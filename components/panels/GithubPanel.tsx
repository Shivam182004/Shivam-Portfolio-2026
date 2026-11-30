import { ArrowUpRight, RepoIcon, StarIcon } from "../icons";
import { Monogram } from "../Art";
import { githubProfile as gh } from "@/lib/content";

export default function GithubPanel() {
  const url = `https://github.com/${gh.username}`;
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-4">
        <div className="h-14 w-14 shrink-0 overflow-hidden rounded-full ring-2 ring-paper-hi">
          <Monogram letter={gh.name.charAt(0)} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-display text-xl font-semibold leading-tight">{gh.name}</p>
          <p className="text-[14px] text-muted">@{gh.username}</p>
        </div>
        <a className="btn btn-primary !h-10 shrink-0 !px-4 !text-[14px]" href={url} target="_blank" rel="noopener noreferrer">
          Visit GitHub <ArrowUpRight width={16} height={16} />
        </a>
      </div>
      <p className="text-[15px] leading-relaxed">{gh.bio}</p>

      <dl className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-ink/10 bg-paper-hi px-4 py-2.5">
          <dt className="text-[12px] text-muted">Repositories</dt>
          <dd className="font-display text-2xl font-semibold leading-tight">{gh.repos}</dd>
        </div>
        <div className="rounded-2xl border border-ink/10 bg-paper-hi px-4 py-2.5">
          <dt className="text-[12px] text-muted">Followers</dt>
          <dd className="font-display text-2xl font-semibold leading-tight">{gh.followers}</dd>
        </div>
      </dl>

      <div>
        <h3 className="mb-2 text-[12px] font-semibold uppercase tracking-[.14em] text-muted">Popular repositories</h3>
        <ul className="grid gap-2 sm:grid-cols-2">
          {gh.popular.map((r) => (
            <li key={r.name}>
              <a
                href={`${url}/${r.name}`}
                target="_blank"
                rel="noopener noreferrer"
                className="block h-full rounded-2xl border border-ink/10 bg-paper-hi px-3.5 py-3 transition-colors hover:border-ink/25"
              >
                <p className="flex items-center gap-1.5 text-[14px] font-semibold">
                  <RepoIcon width={15} height={15} className="text-muted" /> {r.name}
                </p>
                <p className="mt-1 text-[13px] leading-snug text-muted">{r.blurb}</p>
                <p className="mt-2 flex items-center gap-3 text-[12px] text-muted">
                  <span className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ background: r.color }} aria-hidden /> {r.lang}
                  </span>
                  <span className="flex items-center gap-1">
                    <StarIcon width={13} height={13} /> {r.stars}
                  </span>
                </p>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
