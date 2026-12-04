"use client";

import { useState } from "react";
import type { Video } from "@/content/videos";
import { useT } from "./LangProvider";
import { Play } from "./icons";

/** Vždy je vidieť jedno video. Prehrávač YouTube sa načíta až po kliknutí, dovtedy je tu len obrázok. */
export function Videos({ videos }: { videos: Video[] }) {
  const { lang, t } = useT();
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(false);
  const v = videos[at];
  const by = (x: Video) => [x.author, x.length, x.lang !== lang && t.video.lang[x.lang]].filter(Boolean).join(", ");
  return (
    <section className="videos" id="video">
      <h3>{t.video.title}</h3>
      <div className="player">
        {playing ? (
          <iframe
            key={v.id} src={`https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0&hl=${lang}`} title={v.title}
            allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"
          />
        ) : (
          <button type="button" onClick={() => setPlaying(true)} aria-label={t.video.play(v.title)}>
            <img src={`https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`} alt="" loading="lazy" decoding="async" />
            <span className="play"><Play /></span>
          </button>
        )}
      </div>
      <div className="video-head">
        <p><b lang={v.lang}>{v.title}</b><span className="mut">{by(v)}</span></p>
        <a href={`https://www.youtube.com/watch?v=${v.id}`} target="_blank" rel="noreferrer">{t.video.open}</a>
      </div>
      {videos.length > 1 && (
        <>
          <p className="video-other">{t.video.other}</p>
          <div className="video-list">
            {videos.map((x, i) => (
              <button key={x.id} type="button" aria-pressed={i === at} onClick={() => setAt(i)}>
                <b lang={x.lang}>{x.title}</b><span>{by(x)}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
