import React from 'react';
import { SigMFMetadata } from '@/utils/sigmfMetadata';
import { unitPrefixHz } from '@/utils/rf-functions';
import { CLIENT_TYPE_BLOB, CLIENT_TYPE_LOCAL } from '@/api/Models';

export interface MetaViewerProps {
  meta: SigMFMetadata;
  sasToken?: string;
}

function getUrlWithAuth(url: string, type?: string, sasToken?: string): string {
  if (type === CLIENT_TYPE_BLOB && sasToken) {
    const sigParam = sasToken.split('&').find((item) => item.startsWith('sig='));
    if (sigParam) {
      const sig = sigParam.slice(4);
      const encodedSig = encodeURIComponent(sig);
      const encodedSasToken = sasToken.replace(sig, encodedSig);
      return `${url}?${encodedSasToken}`;
    }
    return `${url}?${sasToken}`;
  }
  return url;
}

export const MetaViewer = ({ meta, sasToken }: MetaViewerProps) => {
  if (!meta) return <></>;
  const origin = meta.getOrigin();
  const canDownloadFullRecording = Boolean(origin && origin.type !== CLIENT_TYPE_LOCAL);
  const dataUrl = canDownloadFullRecording ? getUrlWithAuth(meta.getDataUrl(), origin?.type, sasToken) : '';
  const metadataUrl = canDownloadFullRecording ? getUrlWithAuth(meta.getMetadataUrl(), origin?.type, sasToken) : '';

  return (
    <div className="flex justify-evenly border border-primary p-2">
      <div className="flex">
        <div className="text-primary mr-2 text-sm">data type:</div>
        <div className="text-base-content text-sm">{meta.getDataType()}</div>
      </div>
      <div className="flex">
        <div className="text-primary mr-2 text-sm">sample rate:</div>
        <div className="text-base-content text-sm">
          {unitPrefixHz(meta.getSampleRate()).freq} {unitPrefixHz(meta.getSampleRate()).unit}
        </div>
      </div>
      <div className="flex">
        <div className="text-primary mr-2 text-sm">file name:</div>
        <div className="text-base-content text-sm">{meta.getFileName()}</div>
      </div>
      <div className="flex">
        <div className="text-primary mr-2 text-sm">description:</div>
        <div className="text-base-content text-sm">{meta.getDescription()}</div>
      </div>
      {canDownloadFullRecording && (
        <div className="flex">
          <div className="text-primary mr-2 text-sm">download:</div>
          <div className="text-base-content text-sm">
            <a href={dataUrl} download={meta.getDataFileName()} className="link link-hover">
              data
            </a>
            ,&nbsp;
            <a href={metadataUrl} download={meta.getMetadataFileName()} className="link link-hover">
              meta
            </a>
          </div>
        </div>
      )}
    </div>
  );
};

export default MetaViewer;
