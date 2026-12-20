import { ui, projects } from '../data.js'
import './Projects.css'

// trackRef dipakai useScrollScenes untuk mengukur lebar track horizontal
export default function Projects({ t, trackRef }) {
  return (
    <section id="proyek" className="projects" data-scene aria-labelledby="proyek-h">
      <div className="projects__stage">
        <div className="projects__track" ref={trackRef}>
          <div className="projects__intro">
            <h2 id="proyek-h" className="section-title">{t(ui.projects)}</h2>
            <p>{t(ui.projectsIntro)}</p>
          </div>
          {[...projects].sort((a, b) => !!b.pinned - !!a.pinned).map((p) => (
            <article key={p.stack + p.date} className={`project${p.big ? ' project--big' : ''}`}>
              <p className="project__date">{t(p.date)}{p.pinned && <span className="project__pin">{t(ui.pinned)}</span>}</p>
              <h3>{p.links?.length ? <a href={p.links[0].href} target="_blank" rel="noreferrer">{t(p.name)}</a> : t(p.name)}</h3>
              <p className="project__tag">{t(p.tag)}</p>
              <p className="project__text">{t(p.text)}</p>
              <p className="project__stack">
                {p.stack}
                {p.links?.length > 0 && (
                  <span className="project__links">
                    {p.links.map((l) => (
                      <a key={l.href} className="project__link" href={l.href} target="_blank" rel="noreferrer">{t(ui.linkLabel[l.kind])}</a>
                    ))}
                  </span>
                )}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
