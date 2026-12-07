"use client";
import { useState, useRef, useEffect } from "react";
import { Trash2 } from "lucide-react";
import { Button, StyledSelect as Select } from "@repo/ui/components";
import { errorMessages } from "@repo/config";
import { studioContent as copy } from "@repo/content";
import { useAuth } from "@repo/auth";
import { useStudioEditor } from "../../store/EditorProvider.jsx";
export function MusicControl({
  value,
  safeValue,
  onChange,
  field,
  renderFields,
}) {
  const { user } = useAuth();
  const { templateId, template } = useStudioEditor();
  const [library, setLibrary] = useState({ tracks: [], status: "idle" });
  const libraryKey = `${templateId}:${template.version}:${user?.uid ?? "guest"}`;
  const libraryTracks = library.key === libraryKey ? library.tracks : [];
  const libraryStatus =
    library.key === libraryKey ? library.status : user ? "loading" : "idle";
  useEffect(() => {
    if (!user) return;
    const controller = new AbortController();
    const query = new URLSearchParams({
      templateId,
      templateVersion: String(template.version),
    });
    fetch(`/api/music?${query}`, {
      credentials: "same-origin",
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) throw new Error("Library unavailable");
        const data = await response.json();
        if (!Array.isArray(data.tracks)) throw new Error("Library unavailable");
        if (!controller.signal.aborted)
          setLibrary({ key: libraryKey, tracks: data.tracks, status: "ready" });
      })
      .catch(() => {
        if (!controller.signal.aborted)
          setLibrary({ key: libraryKey, tracks: [], status: "failed" });
      });
    return () => controller.abort();
  }, [user?.uid, templateId, template.version, libraryKey]);
  const trackSource = (trackId) =>
    `/api/music/${encodeURIComponent(trackId)}?${new URLSearchParams({ templateId, templateVersion: String(template.version) })}`;
  const selectedTrack = libraryTracks.find(
    (track) => trackSource(track.id) === value?.src,
  );
  const audio = useRef(null);
  const src = safeValue?.src;
  useEffect(() => {
    if (audio.current)
      audio.current.volume = Math.max(
        0,
        Math.min(1, Number(safeValue?.volume) || 0),
      );
  }, [safeValue?.volume, src]);
  const [failedSource, setFailedSource] = useState(null);
  const preset = field.options.some((option) => option.value === value?.src);
  return (
    <div className="studio-music-control">
      <Select
        label={copy.fields.musicPreset}
        value={value?.src ?? ""}
        onChange={(event) =>
          onChange({ ...value, src: event.target.value, trackId: null })
        }
      >
        <option value="">{copy.fields.noMusic}</option>
        {!preset && value?.src && (
          <option value={value.src}>
            {selectedTrack?.title ?? copy.fields.customMusic}
          </option>
        )}
        {field.options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </Select>
      {user ? (
        <>
          <Select
            label={copy.fields.libraryMusic}
            value={selectedTrack?.id ?? ""}
            onChange={(event) => {
              const track = libraryTracks.find(
                (entry) => entry.id === event.target.value,
              );
              onChange(
                track
                  ? {
                      ...value,
                      src: trackSource(track.id),
                      trackId: track.id,
                      title: track.title,
                    }
                  : { ...value, src: "", trackId: null },
              );
            }}
          >
            <option value="">{copy.fields.noMusic}</option>
            {libraryTracks.map((track) => (
              <option key={track.id} value={track.id}>
                {track.title}
              </option>
            ))}
          </Select>
          {libraryStatus !== "ready" || !libraryTracks.length ? (
            <p className="studio-field-hint" role="status">
              {libraryStatus === "loading"
                ? copy.fields.libraryLoading
                : libraryStatus === "failed"
                  ? copy.fields.libraryFailed
                  : copy.fields.libraryEmpty}
            </p>
          ) : null}
          {selectedTrack?.attribution && (
            <p className="studio-field-hint">{selectedTrack.attribution}</p>
          )}
        </>
      ) : (
        <p className="studio-field-hint">{copy.fields.librarySignIn}</p>
      )}
      {!preset && value?.src && !value.src.startsWith("/api/music/") && (
        <p className="studio-field-hint">{copy.fields.legacyAudio}</p>
      )}
      {src && (
        <>
          <audio
            ref={audio}
            aria-label={copy.fields.musicPreview}
            src={src}
            controls
            preload="metadata"
            onError={() => setFailedSource(src)}
          />
          <Button
            variant="ghost"
            icon={<Trash2 size={15} />}
            onClick={() => onChange({ ...value, src: "", trackId: null })}
          >
            {copy.fields.removeMusic}
          </Button>
        </>
      )}
      {failedSource && failedSource === src && (
        <p className="studio-inline-error" role="status">
          {errorMessages.studioMediaFailed}
        </p>
      )}
      {renderFields({ exclude: [field.fields.src?.path].filter(Boolean) })}
    </div>
  );
}
