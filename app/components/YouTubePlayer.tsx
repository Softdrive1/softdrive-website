"use client";

import { useEffect, useRef, useState } from "react";
import { claimPlayback, registerPlayer, setPlaying } from "./playerBus";

const YT_ORIGIN = "https://www.youtube-nocookie.com";

/* Video set: a locally hosted poster until it is tapped, then the YouTube
   embed. Nothing is requested from YouTube before that tap. Joins the shared
   player bus through YouTube's postMessage protocol, so no API script. */
export default function YouTubePlayer({
  videoId,
  title,
  poster,
}: {
  videoId: string;
  title: string;
  poster: string;
}) {
  const [active, setActive] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    if (!active) return;
    const send = (message: object) =>
      iframeRef.current?.contentWindow?.postMessage(
        JSON.stringify(message),
        YT_ORIGIN
      );
    const me = {
      pause: () => send({ event: "command", func: "pauseVideo", args: [] }),
    };
    const unregister = registerPlayer(me);
    claimPlayback(me);

    let last: number | undefined;
    const onMessage = (e: MessageEvent) => {
      if (
        e.origin !== YT_ORIGIN ||
        e.source !== iframeRef.current?.contentWindow ||
        typeof e.data !== "string"
      )
        return;
      let state: unknown;
      try {
        state = JSON.parse(e.data)?.info?.playerState;
      } catch {
        return;
      }
      if (typeof state !== "number" || state === last) return;
      last = state;
      if (state === 1) claimPlayback(me); // playing
      else if (state === 0 || state === 2) setPlaying(me, false); // ended, paused
    };
    window.addEventListener("message", onMessage);

    // Ask the embed to report its state once it has loaded.
    const iframe = iframeRef.current;
    const listen = () => send({ event: "listening", id: videoId });
    iframe?.addEventListener("load", listen);
    return () => {
      window.removeEventListener("message", onMessage);
      iframe?.removeEventListener("load", listen);
      unregister();
    };
  }, [active, videoId]);

  return (
    <>
      <div className="yt-frame">
        {active ? (
          <iframe
            ref={iframeRef}
            src={`${YT_ORIGIN}/embed/${videoId}?autoplay=1&playsinline=1&rel=0&enablejsapi=1`}
            title={title}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        ) : (
          <button
            type="button"
            className="yt-poster"
            onClick={() => setActive(true)}
            aria-label={`Play video: ${title}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={poster} alt="" width={1280} height={720} loading="lazy" />
            <span className="yt-play" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor">
                <path d="M8 5.5v13l11-6.5z" />
              </svg>
            </span>
          </button>
        )}
      </div>
      <a
        className="sc-fallback yt-caption font-label"
        href={`https://www.youtube.com/watch?v=${videoId}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        <span>{title}</span>
        <span>YouTube ↗</span>
      </a>
    </>
  );
}
