import test from "node:test";
import assert from "node:assert/strict";
import {
  errorMessages,
  successMessages,
  validationMessages,
} from "@repo/config";
import { createToast } from "./create-toast.js";

function setup() {
  const calls = [];
  const adapter = {};
  for (const type of ["success", "error", "warning", "info", "promise"]) {
    adapter[type] = (value, options) => {
      const id = options.id ?? `generated-${calls.length}`;
      calls.push({ type, value, options, id });
      return id;
    };
  }
  adapter.dismiss = (id) => calls.push({ type: "dismiss", id });
  return { toast: createToast(adapter), calls, adapter };
}

test("deduplicates active messages and permits them after dismissal", () => {
  const { toast, calls } = setup();
  const id = toast.success("changesSaved");
  assert.equal(toast.success(successMessages.changesSaved), id);
  assert.equal(calls.length, 1);
  calls[0].options.onDismiss(id);
  toast.success("changesSaved");
  assert.equal(calls.length, 2);
});

test("maps catalogs and hides unknown backend values and unsafe options", () => {
  const { toast, calls } = setup();
  toast.error(new Error("secret backend token"), {
    description: "sensitive details",
  });
  toast.error("unknown backend exception");
  assert.equal(calls.length, 1);
  assert.equal(calls[0].value, "Error");
  assert.equal(calls[0].options.description, errorMessages.unexpected);
  toast.validation("invalidEmail");
  assert.equal(calls[1].type, "warning");
  assert.equal(calls[1].options.description, validationMessages.invalidEmail);
  toast.success("linkCopied");
  assert.equal(calls[2].options.description, successMessages.linkCopied);
});

test("promise factories execute once and retain their result", async () => {
  const { toast, calls } = setup();
  let executions = 0;
  const operation = () => {
    executions += 1;
    return 42;
  };
  const first = toast.promise(operation, {
    id: "save",
    success: "changesSaved",
  });
  const duplicate = toast.promise(operation, {
    id: "save",
    success: "changesSaved",
  });
  assert.equal(first, duplicate);
  assert.equal(await first.promise, 42);
  assert.equal(executions, 1);
  assert.equal(calls.length, 1);
  assert.equal(
    calls[0].options.description.success,
    successMessages.changesSaved,
  );
});

test("promise failures stay rejectable while display text remains safe", async () => {
  const { toast, calls } = setup();
  const failure = new Error("private backend stack");
  const result = toast.promise(
    () => {
      throw failure;
    },
    { error: failure.message },
  );
  await assert.rejects(result.promise, (error) => error === failure);
  assert.equal(calls[0].options.description.error, errorMessages.unexpected);
});

test("loading and promise notifications have independent identities", async () => {
  const { toast, calls } = setup();
  const loading = toast.loading("working", { id: "operation" });
  const result = toast.promise(() => "done", { id: "operation" });
  assert.notEqual(loading, result.id);
  assert.equal(await result.promise, "done");
  assert.equal(
    calls[0].options.description.loading,
    "Working on your request…",
  );
  toast.dismiss(loading);
  assert.equal(calls.at(-1).id, loading);
});

test("late dismissal callbacks cannot clear a replacement notification", () => {
  const { toast, calls } = setup();
  const id = toast.info();
  const oldDismiss = calls[0].options.onDismiss;
  toast.dismiss(id);
  toast.info();
  oldDismiss(id);
  toast.info();
  assert.equal(calls.filter((call) => call.type === "info").length, 2);
});
