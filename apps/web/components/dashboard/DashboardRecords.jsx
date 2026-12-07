"use client";
import { useEffect, useRef, useState } from "react";
import {
  Send,
  Clock3,
  ReceiptText,
  ArrowUpRight,
  Copy,
  MessageCircle,
  ChartNoAxesColumn,
  RefreshCw,
} from "lucide-react";
import { Button, Modal, EmptyState } from "@repo/ui/components";
import { toast } from "@repo/ui/utils";
import { AnimatedSwap } from "@repo/ui/animations";
import { dashboardContent as copy } from "@repo/content";
import { signInPath } from "@repo/auth/navigation";
import { dashboardConfig } from "@repo/config";
import {
  CreateButton,
  DashboardError,
  dateLabel,
  moneyLabel,
} from "./DashboardParts.jsx";
const noInvitations = [];

/** The UI also removes active names/artwork at expiry while a tab stays open.
 * Server guards remain authoritative; previously downloaded copies cannot be recalled. */
export function useInvitationClock(items, initial = 0) {
  const [now, setNow] = useState(initial);
  useEffect(() => {
    let timer;
    const tick = () => {
      clearTimeout(timer);
      const current = Date.now();
      setNow(current);
      const next = items
        .map((item) => Date.parse(item.expiresAt))
        .filter((time) => time > current);
      timer = setTimeout(
        tick,
        Math.min(60_000, ...next.map((time) => time - current + 5)),
      );
    };
    tick();
    window.addEventListener("focus", tick);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("focus", tick);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [items]);
  return now;
}
export function visibleInvitation(item, now) {
  if (
    item.publicationStatus === "published" &&
    Date.parse(item.expiresAt) > now
  )
    return item;
  return {
    invitationId: item.invitationId,
    publicationStatus:
      item.publicationStatus === "published"
        ? "expired"
        : item.publicationStatus,
    expiresAt: item.expiresAt,
    publishedAt: item.publishedAt,
    viewCount: item.viewCount,
  };
}
export function StatusLabel({ status, payment = false, order = false }) {
  const catalog = payment
    ? copy.paymentStatuses
    : order
      ? copy.orderStatuses
      : copy.status;
  return (
    <span className="dashboard-status" data-status={status}>
      {catalog[status] ?? copy.unavailable}
    </span>
  );
}
function InvitationCard({ item, onDetails, headingAs }) {
  const Heading = headingAs === "h2" ? "h2" : "h3";
  const active = item.publicationStatus === "published";
  return (
    <article className="dashboard-invitation-card">
      <div className="dashboard-invitation-art">
        {active && item.thumbnail ? (
          <>
            <img
              src={item.thumbnail}
              alt={`${copy.templateArtwork}: ${item.templateName}`}
              width="600"
              height="360"
              loading="lazy"
            />
            <span className="dashboard-art-label">{copy.templateArtwork}</span>
          </>
        ) : (
          <Clock3 size={36} aria-hidden="true" />
        )}
        <StatusLabel status={item.publicationStatus} />
      </div>
      <div className="dashboard-invitation-copy">
        <p className="dashboard-small">
          {active ? item.templateName : copy.noPersonalPreview}
        </p>
        <Heading>
          {active
            ? item.name || copy.untitled
            : ["expired", "cleanupPending", "cleanupFailed"].includes(
                  item.publicationStatus,
                )
              ? copy.expiredName
              : copy.privateName}
        </Heading>
        <dl className="dashboard-card-facts">
          <div>
            <dt>{active ? copy.eventDate : copy.expiresAt}</dt>
            <dd>{dateLabel(active ? item.eventDate : item.expiresAt)}</dd>
          </div>
          <div>
            <dt>{copy.views}</dt>
            <dd>{item.viewCount ?? copy.unavailable}</dd>
          </div>
        </dl>
        <Button
          appearance="paper"
          variant="outline"
          onClick={() => onDetails(item.invitationId)}
          icon={<ArrowUpRight size={16} />}
        >
          {copy.invitationDetails}
        </Button>
      </div>
    </article>
  );
}
function InvitationDetails({ item, onClose }) {
  const active = item.publicationStatus === "published";
  // No guest route exists yet. Never invent a working link from a slug.
  const publicURL = item.publicURL ?? null;
  return (
    <Modal
      open
      onClose={onClose}
      title={copy.invitationDetails}
      closeLabel={copy.close}
      className="dashboard-detail-modal"
    >
      <StatusLabel status={item.publicationStatus} />
      <h3>
        {active
          ? item.name || copy.untitled
          : ["expired", "cleanupPending", "cleanupFailed"].includes(
                item.publicationStatus,
              )
            ? copy.expiredName
            : copy.privateName}
      </h3>
      <dl className="dashboard-detail-list">
        {active && (
          <>
            <div>
              <dt>{copy.template}</dt>
              <dd>{item.templateName}</dd>
            </div>
            <div>
              <dt>{copy.eventDate}</dt>
              <dd>{dateLabel(item.eventDate)}</dd>
            </div>
            <div>
              <dt>{copy.timezone}</dt>
              <dd>{item.eventTimezone}</dd>
            </div>
          </>
        )}
        <div>
          <dt>{copy.publishedAt}</dt>
          <dd>{dateLabel(item.publishedAt)}</dd>
        </div>
        <div>
          <dt>{copy.expiresAt}</dt>
          <dd>
            {item.expiresAt
              ? new Intl.DateTimeFormat("en-IN", {
                  dateStyle: "medium",
                  timeStyle: "short",
                  timeZone: item.eventTimezone ?? "UTC",
                }).format(new Date(item.expiresAt))
              : copy.unavailable}{" "}
            ({item.eventTimezone ?? "UTC"})
          </dd>
        </div>
      </dl>
      <section className="dashboard-analytics">
        <h4>
          <ChartNoAxesColumn size={18} aria-hidden="true" />
          {copy.analytics}
        </h4>
        <div>
          <strong>{item.viewCount ?? 0}</strong>
          <span>{copy.views}</span>
          <strong>
            {active
              ? Math.max(
                  0,
                  Math.ceil(
                    (Date.parse(item.expiresAt) - Date.now()) / 86_400_000,
                  ),
                )
              : 0}
          </strong>
          <span>{copy.daysRemaining}</span>
        </div>
        <p>{copy.viewsNote}</p>
      </section>
      <details className="dashboard-explanation">
        <summary>{copy.expiresAt}</summary>
        <p>{copy.expirationNote}</p>
      </details>
      {active && (
        <>
          <p className="dashboard-small">{copy.publicPending}</p>
          <div className="dashboard-actions">
            <Button
              appearance="paper"
              disabled={!publicURL}
              href={publicURL}
              variant="outline"
            >
              {copy.view}
            </Button>
            <Button
              appearance="paper"
              disabled={!publicURL}
              variant="outline"
              icon={<Copy size={16} />}
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(publicURL);
                  toast.success("invitationLinkCopied");
                } catch {
                  toast.error("invitationCopyFailed");
                }
              }}
            >
              {copy.copy}
            </Button>
            <Button
              appearance="paper"
              disabled={!publicURL}
              href={
                publicURL
                  ? `https://wa.me/?text=${encodeURIComponent(publicURL)}`
                  : undefined
              }
              variant="outline"
              icon={<MessageCircle size={16} />}
            >
              {copy.whatsapp}
            </Button>
          </div>
          <details className="dashboard-explanation">
            <summary>{copy.edit}</summary>
            <p>{copy.editNote}</p>
            <Button appearance="paper" disabled variant="outline">
              {copy.edit}
            </Button>
          </details>
        </>
      )}
    </Modal>
  );
}
function OrderRow({ item, onDetails, headingAs }) {
  const Heading = headingAs === "h2" ? "h2" : "h3";
  return (
    <article className="dashboard-order-row">
      <span className="dashboard-order-icon">
        <ReceiptText size={22} aria-hidden="true" />
      </span>
      <div>
        <Heading>{item.templateName}</Heading>
        <p className="dashboard-small">{item.orderId}</p>
        <p className="dashboard-small">{dateLabel(item.createdAt)}</p>
      </div>
      <div className="dashboard-order-amount">
        <strong>{moneyLabel(item.amountPaise)}</strong>
        <StatusLabel status={item.paymentStatus} payment />
      </div>
      <Button
        appearance="paper"
        variant="outline"
        size="sm"
        onClick={() => onDetails(item.orderId)}
      >
        {copy.orders.details}
      </Button>
    </article>
  );
}
function OrderDetails({ item, onClose }) {
  return (
    <Modal
      open
      onClose={onClose}
      title={copy.orders.details}
      closeLabel={copy.close}
      className="dashboard-detail-modal"
    >
      <h3>{item.templateName}</h3>
      <dl className="dashboard-detail-list">
        {[
          [copy.orderId, item.orderId],
          [copy.orderDate, dateLabel(item.createdAt)],
          [copy.amount, moneyLabel(item.amountPaise)],
          [
            copy.payment,
            <StatusLabel key="payment" status={item.paymentStatus} payment />,
          ],
          [
            copy.orderStatus,
            <StatusLabel key="order" status={item.orderStatus} order />,
          ],
          [
            copy.orders.reference,
            item.transactionReference || copy.orders.noReference,
          ],
        ].map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <p>{copy.orders.receiptNote}</p>
      <Button appearance="paper" disabled variant="outline">
        {copy.orders.receipt}
      </Button>
    </Modal>
  );
}

export function RecordList({
  items,
  resource = "invitations",
  asOf = 0,
  headingAs = "h3",
}) {
  const [selected, setSelected] = useState(null);
  const now = useInvitationClock(
    resource === "invitations" ? items : noInvitations,
    asOf,
  );
  const safeItems =
    resource === "invitations"
      ? items.map((item) => visibleInvitation(item, now))
      : items;
  const current = safeItems.find(
    (item) => (item.invitationId ?? item.orderId) === selected,
  );
  return (
    <>
      <div
        className={
          resource === "invitations"
            ? "dashboard-invitation-grid"
            : "dashboard-order-list"
        }
      >
        {safeItems.map((item) =>
          resource === "invitations" ? (
            <InvitationCard
              key={item.invitationId}
              item={item}
              onDetails={setSelected}
              headingAs={headingAs}
            />
          ) : (
            <OrderRow
              key={item.orderId}
              item={item}
              onDetails={setSelected}
              headingAs={headingAs}
            />
          ),
        )}
      </div>
      {current &&
        (resource === "invitations" ? (
          <InvitationDetails item={current} onClose={() => setSelected(null)} />
        ) : (
          <OrderDetails item={current} onClose={() => setSelected(null)} />
        ))}
    </>
  );
}

export function DashboardRecords({ resource, initialPage }) {
  const [data, setData] = useState(initialPage);
  const [group, setGroup] = useState("active");
  const [busy, setBusy] = useState(false);
  const requestRef = useRef(null);
  const sequence = useRef(0);
  useEffect(() => {
    setData(initialPage);
  }, [initialPage]);
  useEffect(() => () => requestRef.current?.abort(), []);
  const now = useInvitationClock(
    data.items ?? noInvitations,
    Date.parse(data.asOf ?? "1970-01-01"),
  );
  async function load(nextGroup = group, more = false) {
    requestRef.current?.abort();
    const controller = new AbortController();
    requestRef.current = controller;
    const revision = ++sequence.current;
    setBusy(true);
    try {
      const query = new URLSearchParams();
      if (resource === "invitations") query.set("group", nextGroup);
      if (more && data.nextCursor) query.set("afterId", data.nextCursor);
      const response = await fetch(
        `${dashboardConfig.apiBase}/${resource}?${query}`,
        { cache: "no-store", signal: controller.signal },
      );
      if (response.status === 401) {
        window.location.assign(signInPath(window.location.pathname));
        return;
      }
      if (!response.ok) throw new Error("Unavailable");
      const result = await response.json();
      if (revision !== sequence.current) return;
      setData((previous) => ({
        ...result,
        items: more
          ? [
              ...new Map(
                [...previous.items, ...result.items].map((item) => [
                  item.invitationId ?? item.orderId,
                  item,
                ]),
              ).values(),
            ]
          : result.items,
      }));
    } catch (error) {
      if (error.name !== "AbortError" && revision === sequence.current) {
        if (!more) setData({ error: true });
        toast.error("dashboardLoadFailed");
      }
    } finally {
      if (revision === sequence.current) setBusy(false);
    }
  }
  const items = (data.items ?? [])
    .map((item) =>
      resource === "invitations" ? visibleInvitation(item, now) : item,
    )
    .filter(
      (item) =>
        resource !== "invitations" ||
        group === "all" ||
        (group === "active"
          ? item.publicationStatus === "published"
          : item.publicationStatus !== "published"),
    );
  return (
    <>
      {resource === "invitations" && (
        <div
          className="dashboard-filter-tabs"
          role="group"
          aria-label={copy.invitations.title}
        >
          {copy.invitations.tabs.map((tab) => (
            <Button
              appearance="paper"
              key={tab.id}
              variant="ghost"
              aria-pressed={group === tab.id}
              onClick={() => {
                if (group !== tab.id) {
                  setGroup(tab.id);
                  setData({ items: [] });
                  void load(tab.id);
                }
              }}
            >
              {tab.label}
            </Button>
          ))}
        </div>
      )}
      <div aria-busy={busy} aria-live="polite">
        <AnimatedSwap swapKey={group}>
          {data.error ? (
            <DashboardError>
              <Button
                appearance="paper"
                variant="outline"
                onClick={() => void load()}
              >
                {copy.retry}
              </Button>
            </DashboardError>
          ) : items.length ? (
            <RecordList
              items={items}
              resource={resource}
              asOf={now}
              headingAs="h2"
            />
          ) : (
            <EmptyState
              title={
                busy
                  ? copy.loading
                  : resource === "orders"
                    ? copy.orders.emptyTitle
                    : group === "active"
                      ? copy.invitations.emptyTitle
                      : copy.nothingHere
              }
              description={
                resource === "orders"
                  ? copy.orders.emptyDescription
                  : copy.invitations.emptyDescription
              }
              icon={
                resource === "orders" ? (
                  <ReceiptText size={26} />
                ) : (
                  <Send size={26} />
                )
              }
            >
              <CreateButton />
            </EmptyState>
          )}
        </AnimatedSwap>
      </div>
      <div className="dashboard-pagination">
        {data.nextCursor && (
          <Button
            appearance="paper"
            variant="outline"
            loading={busy}
            onClick={() => void load(group, true)}
          >
            {copy.loadMore}
          </Button>
        )}
        <Button
          appearance="paper"
          variant="ghost"
          disabled={busy}
          icon={<RefreshCw size={16} />}
          onClick={() => void load()}
        >
          {copy.refresh}
        </Button>
      </div>
    </>
  );
}
