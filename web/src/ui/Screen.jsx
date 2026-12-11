import TopBar from './TopBar.jsx';

/** One phone screen: bar + large title + padded content. tabs: leave room for the bottom tab bar. */
export default function Screen({ title, sub, back = false, right = null, tabs = false, large = true, className = '', children }) {
  return (
    <>
      {title !== undefined && <TopBar title={title} sub={sub} back={back} right={right} large={large} />}
      <div className={`m-screen ${className}`} data-tabs={tabs || undefined}>{children}</div>
    </>
  );
}
