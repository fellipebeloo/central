import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import type { AdCreated, CampaignStructure } from '../types';
import { apiFetch } from '../lib/api';
import { useAdCreator } from '../hooks/useAdCreator';
import AdDropZone from '../components/AdDropZone';
import CopyEditor from '../components/CopyEditor';
import AdStatusToggle from '../components/AdStatusToggle';
import AdvantagePlusToggle from '../components/AdvantagePlusToggle';
import { formatDateBR } from '../lib/format';

export default function AdCreator() {
  const { id } = useParams<{ id: string }>();
  const creator = useAdCreator();
  const [campaigns, setCampaigns] = useState<CampaignStructure[]>([]);
  const [selectedCampaign, setSelectedCampaign] = useState<CampaignStructure | null>(null);
  const [createdAds, setCreatedAds] = useState<AdCreated[]>([]);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');
  const [accountId, setAccountId] = useState('');

  useEffect(() => {
    if (!id) return;
    // Load client ad account id and structure
    apiFetch<{ ad_account_id?: string }>(`/api/clients/${id}`)
      .then((client) => {
        if (client.ad_account_id) {
          setAccountId(client.ad_account_id);
          return apiFetch<CampaignStructure[]>(`/api/ads/structure?clientId=${id}`);
        }
        return [];
      })
      .then(setCampaigns)
      .catch((e: Error) => setError(e.message));

    apiFetch<AdCreated[]>(`/api/ads/created?clientId=${id}`)
      .then(setCreatedAds)
      .catch(() => {});
  }, [id]);

  async function handleCreate() {
    if (!creator.assetId || !creator.headline || !creator.adsetId) {
      setError('Preencha todos os campos: criativo, headline e conjunto de anúncios');
      return;
    }
    setCreating(true);
    setError('');
    try {
      const result = await apiFetch<{ adId: string; status: string }>('/api/ads/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientId: id,
          adsetId: creator.adsetId,
          assetId: creator.assetId,
          assetType: creator.assetType,
          headline: creator.headline,
          body: creator.body,
          status: creator.status,
          advantagePlus: creator.advantagePlus,
        }),
      });
      const newAd: AdCreated = {
        id: result.adId,
        client_id: id || '',
        campaign_id: creator.campaignId,
        adset_id: creator.adsetId,
        headline: creator.headline,
        body: creator.body,
        asset_type: creator.assetType || undefined,
        meta_asset_id: creator.assetId,
        status: result.status as 'ACTIVE' | 'PAUSED',
        advantage_plus: creator.advantagePlus,
        created_at: new Date().toISOString(),
      };
      setCreatedAds([newAd, ...createdAds]);
      creator.reset();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setCreating(false);
    }
  }

  async function handleToggleStatus(adId: string, currentStatus: 'ACTIVE' | 'PAUSED') {
    const newStatus = currentStatus === 'ACTIVE' ? 'PAUSED' : 'ACTIVE';
    await apiFetch(`/api/ads/${adId}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus, accountId }),
    });
    setCreatedAds((ads) => ads.map((a) => a.id === adId ? { ...a, status: newStatus } : a));
  }

  return (
    <div style={{ maxWidth: '900px' }}>
      <div style={{ marginBottom: '24px' }}>
        <div style={{ fontSize: '22px', fontWeight: 700, color: 'var(--text)', fontFamily: 'var(--sans)', letterSpacing: '-0.4px' }}>Criar Anúncio</div>
        <div style={{ fontSize: '13px', color: 'var(--text-muted)', fontFamily: 'var(--sans)', marginTop: '4px' }}>
          Crie anúncios diretamente via Meta API sem abrir o Ads Manager
        </div>
      </div>

      {error && <div style={{ background: 'var(--red-dim)', border: '1px solid var(--red)', borderRadius: '10px', padding: '12px 16px', marginBottom: '16px', fontSize: '13px', color: 'var(--red)', fontFamily: 'var(--sans)' }}>{error}</div>}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '32px' }}>
        {/* Step 1: Upload */}
        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '12px', padding: '20px' }}>
          <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', fontFamily: 'var(--sans)', marginBottom: '14px' }}>
            1. Criativo
          </div>
          <AdDropZone
            clientId={id || ''}
            accountId={accountId}
            onUpload={({ assetId, assetType }) => { creator.setAssetId(assetId); creator.setAssetType(assetType); }}
          />
        </div>

        {/* Step 2: Copy */}
        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '12px', padding: '20px' }}>
          <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', fontFamily: 'var(--sans)', marginBottom: '14px' }}>
            2. Título e Legenda
          </div>
          <CopyEditor
            clientId={id || ''}
            assetType={creator.assetType}
            headline={creator.headline}
            body={creator.body}
            onHeadlineChange={creator.setHeadline}
            onBodyChange={creator.setBody}
          />
        </div>

        {/* Step 3: Campaign structure */}
        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '12px', padding: '20px' }}>
          <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', fontFamily: 'var(--sans)', marginBottom: '14px' }}>
            3. Campanha e Conjunto
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
            <select value={creator.campaignId}
              onChange={(e) => {
                creator.setCampaignId(e.target.value);
                creator.setAdsetId('');
                const camp = campaigns.find((c) => c.id === e.target.value) || null;
                setSelectedCampaign(camp);
              }}
              style={{ flex: 1, background: 'var(--surface-alt)', border: '1px solid var(--border-light)', color: 'var(--text)', borderRadius: '8px', padding: '9px 12px', fontFamily: 'var(--sans)', fontSize: '13px', outline: 'none', cursor: 'pointer' }}>
              <option value="">Selecionar campanha</option>
              {campaigns.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <select value={creator.adsetId} onChange={(e) => creator.setAdsetId(e.target.value)} disabled={!selectedCampaign}
              style={{ flex: 1, background: 'var(--surface-alt)', border: '1px solid var(--border-light)', color: selectedCampaign ? 'var(--text)' : 'var(--text-muted)', borderRadius: '8px', padding: '9px 12px', fontFamily: 'var(--sans)', fontSize: '13px', outline: 'none', cursor: selectedCampaign ? 'pointer' : 'not-allowed' }}>
              <option value="">Selecionar conjunto</option>
              {selectedCampaign?.adsets.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
            </select>
          </div>
        </div>

        {/* Step 4: Settings */}
        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '12px', padding: '20px' }}>
          <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', fontFamily: 'var(--sans)', marginBottom: '14px' }}>
            4. Configurações
          </div>
          <div style={{ display: 'flex', gap: '24px', alignItems: 'center', flexWrap: 'wrap' }}>
            <div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--sans)', marginBottom: '6px' }}>Status inicial</div>
              <AdStatusToggle status={creator.status} onChange={creator.setStatus} />
            </div>
            <div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--sans)', marginBottom: '6px' }}>Advantage+</div>
              <AdvantagePlusToggle value={creator.advantagePlus} onChange={creator.setAdvantagePlus} />
            </div>
          </div>
        </div>

        {/* Create button */}
        <button onClick={handleCreate} disabled={creating}
          style={{ padding: '12px 28px', background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: '10px', fontSize: '14px', fontFamily: 'var(--sans)', fontWeight: 700, cursor: creating ? 'wait' : 'pointer', opacity: creating ? 0.7 : 1, alignSelf: 'flex-start' }}>
          {creating ? 'Criando anúncio...' : 'Criar anúncio'}
        </button>
      </div>

      {/* Created ads list */}
      {createdAds.length > 0 && (
        <div>
          <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text)', fontFamily: 'var(--sans)', marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Criados aqui
          </div>
          <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '12px', overflow: 'hidden' }}>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr>
                    {['Headline', 'Conjunto', 'Status', 'Advantage+', 'Data'].map((h) => (
                      <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)', fontFamily: 'var(--sans)', textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: '1px solid var(--border)', whiteSpace: 'nowrap' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {createdAds.map((ad) => (
                    <tr key={ad.id} style={{ borderBottom: '1px solid var(--border)' }}>
                      <td style={{ padding: '10px 16px', fontSize: '13px', fontFamily: 'var(--sans)', color: 'var(--text)', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{ad.headline}</td>
                      <td style={{ padding: '10px 16px', fontSize: '12px', fontFamily: 'var(--sans)', color: 'var(--text-dim)', whiteSpace: 'nowrap' }}>{ad.adset_id}</td>
                      <td style={{ padding: '10px 16px' }}>
                        <AdStatusToggle status={ad.status} onChange={() => handleToggleStatus(ad.id, ad.status)} />
                      </td>
                      <td style={{ padding: '10px 16px' }}>
                        {ad.advantage_plus
                          ? <span style={{ fontSize: '10px', background: 'var(--accent-dim)', color: 'var(--accent)', padding: '2px 8px', borderRadius: '4px', fontFamily: 'var(--sans)', fontWeight: 600 }}>Ativo</span>
                          : <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontFamily: 'var(--sans)' }}>—</span>}
                      </td>
                      <td style={{ padding: '10px 16px', fontSize: '12px', fontFamily: 'var(--mono)', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                        {formatDateBR(ad.created_at.slice(0, 10))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
