import React from 'react';
import '@testing-library/jest-dom';
import { describe, expect, test } from 'vitest';
import { render, screen } from '@testing-library/react';

import { SigMFMetadata } from '@/utils/sigmfMetadata';
import { MetaViewer } from '../meta-viewer';
import { CLIENT_TYPE_API, CLIENT_TYPE_BLOB, CLIENT_TYPE_LOCAL } from '@/api/Models';

function makeMeta(type: string) {
  return Object.assign(
    new SigMFMetadata(),
    JSON.parse(
      JSON.stringify({
        global: {
          'core:datatype': 'datatype test',
          'core:version': 'version test',
          'core:offset': 0,
          'core:sample_rate': 1,
          'core:description':
            'lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
          'traceability:origin': {
            type,
            account: 'gnuradio',
            container: 'iqengine',
            file_path: 'bluetooth',
          },
        },
      })
    )
  );
}

describe('MetaViewer list component', () => {
  const meta = makeMeta(CLIENT_TYPE_API);

  test('Renders correctly with full recording download links for API recordings', async () => {
    render(<MetaViewer meta={meta} />);
    expect(await screen.findByText('datatype test')).toBeInTheDocument();
    expect(await screen.findByText('1 Hz')).toBeInTheDocument();
    expect(await screen.findByText('bluetooth')).toBeInTheDocument();
    expect(
      await screen.findByText(
        'lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.'
      )
    ).toBeInTheDocument();

    const dataLink = screen.getByRole('link', { name: 'data' });
    const metaLink = screen.getByRole('link', { name: 'meta' });
    expect(dataLink).toHaveAttribute('href', '/api/datasources/gnuradio/iqengine/bluetooth.sigmf-data');
    expect(dataLink).toHaveAttribute('download', 'bluetooth.sigmf-data');
    expect(metaLink).toHaveAttribute('href', '/api/datasources/gnuradio/iqengine/bluetooth.sigmf-meta');
    expect(metaLink).toHaveAttribute('download', 'bluetooth.sigmf-meta');
  });

  test('Appends encoded SAS token to download links for azure_blob recordings', () => {
    const blobMeta = makeMeta(CLIENT_TYPE_BLOB);
    render(<MetaViewer meta={blobMeta} sasToken="sp=r&sig=a+b/c=" />);

    const dataLink = screen.getByRole('link', { name: 'data' });
    const metaLink = screen.getByRole('link', { name: 'meta' });
    expect(dataLink).toHaveAttribute(
      'href',
      'https://gnuradio.blob.core.windows.net/iqengine/bluetooth.sigmf-data?sp=r&sig=a%2Bb%2Fc%3D'
    );
    expect(metaLink).toHaveAttribute(
      'href',
      'https://gnuradio.blob.core.windows.net/iqengine/bluetooth.sigmf-meta?sp=r&sig=a%2Bb%2Fc%3D'
    );
  });

  test('Hides download links for local recordings', () => {
    const localMeta = makeMeta(CLIENT_TYPE_LOCAL);
    render(<MetaViewer meta={localMeta} />);

    expect(screen.queryByRole('link', { name: 'data' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'meta' })).not.toBeInTheDocument();
  });
});
