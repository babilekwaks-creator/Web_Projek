'use client';

import Icon from './Icon';

export default function PrintButton() {
  return (
    <button type="button" className="btn ghost" onClick={() => window.print()}>
      <Icon name="print" /> Cetak
    </button>
  );
}
