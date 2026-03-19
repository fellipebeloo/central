import { useState } from 'react';

export function useAdCreator() {
  const [assetId, setAssetId] = useState('');
  const [assetType, setAssetType] = useState<'video' | 'image' | ''>('');
  const [headline, setHeadline] = useState('');
  const [body, setBody] = useState('');
  const [campaignId, setCampaignId] = useState('');
  const [adsetId, setAdsetId] = useState('');
  const [advantagePlus, setAdvantagePlus] = useState(false);
  const [status, setStatus] = useState<'ACTIVE' | 'PAUSED'>('PAUSED');

  function reset() {
    setAssetId('');
    setAssetType('');
    setHeadline('');
    setBody('');
    setCampaignId('');
    setAdsetId('');
    setAdvantagePlus(false);
    setStatus('PAUSED');
  }

  return {
    assetId, setAssetId,
    assetType, setAssetType,
    headline, setHeadline,
    body, setBody,
    campaignId, setCampaignId,
    adsetId, setAdsetId,
    advantagePlus, setAdvantagePlus,
    status, setStatus,
    reset,
  };
}
