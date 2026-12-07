/** Generate the original, non-vendor demo cue; no copyrighted recording is used. */
import { writeFileSync } from "node:fs";

const destination = process.argv[2];
if (!destination) throw new Error("Pass the output WAV path.");
const rate = 22050;
const duration = 16;
const count = rate * duration;
const buffer = Buffer.alloc(44 + count * 2);
buffer.write("RIFF", 0);
buffer.writeUInt32LE(36 + count * 2, 4);
buffer.write("WAVEfmt ", 8);
buffer.writeUInt32LE(16, 16);
buffer.writeUInt16LE(1, 20);
buffer.writeUInt16LE(1, 22);
buffer.writeUInt32LE(rate, 24);
buffer.writeUInt32LE(rate * 2, 28);
buffer.writeUInt16LE(2, 32);
buffer.writeUInt16LE(16, 34);
buffer.write("data", 36);
buffer.writeUInt32LE(count * 2, 40);

const chords = [
  [62, 66, 69, 74],
  [59, 62, 66, 71],
  [55, 59, 62, 67],
  [57, 61, 64, 69],
];
const frequency = (midi) => 440 * 2 ** ((midi - 69) / 12);
const notes = [];
for (let chord = 0; chord < chords.length; chord++) {
  for (let beat = 0; beat < 8; beat++) {
    const pattern = [0, 2, 1, 3, 2, 1, 3, 2];
    notes.push({
      time: chord * 4 + beat * 0.5,
      frequency: frequency(chords[chord][pattern[beat]]),
    });
  }
}
for (let index = 0; index < count; index++) {
  const time = index / rate;
  let sample = 0;
  for (const note of notes) {
    const age = time - note.time;
    if (age < 0 || age > 3) continue;
    const envelope = (1 - Math.exp(-age * 70)) * Math.exp(-age * 2.2);
    const phase = 2 * Math.PI * note.frequency * age;
    sample +=
      envelope *
      (Math.sin(phase) +
        0.18 * Math.sin(phase * 2) +
        0.05 * Math.sin(phase * 3)) *
      0.16;
  }
  const fade = Math.min(1, time / 0.1, (duration - time) / 0.6);
  buffer.writeInt16LE(
    Math.round(Math.max(-1, Math.min(1, sample * fade)) * 32767),
    44 + index * 2,
  );
}
writeFileSync(destination, buffer);
process.stdout.write("Created the original Garden Prelude demo cue.\n");
