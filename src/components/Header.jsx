import React from 'react';

function Header() {
  return (
    <header className="app-header">
      <div className="app-header__brand">
        <img src={`${import.meta.env.BASE_URL}prime-mark.svg`} width="38" height="38" alt="" />
        <span>PRIME / Sales console</span>
      </div>
    </header>
  );
}
export default React.memo(Header);
