import { useState } from 'react';
import * as XLSX from 'xlsx';
import {
  Upload, FileSpreadsheet, Download, X, CheckCircle, AlertTriangle, Trash2, Edit3, UserCheck, Check
} from 'lucide-react';
import Swal from 'sweetalert2';
import { leadsAPI } from '../../api';

const SAMPLE_HEADERS = [
  'Name', 'Company', 'Phone', 'WhatsApp', 'Email', 'City', 'Source', 'Requirement', 'Estimated Value', 'Status'
];

const VALID_SOURCES = ['Facebook Ads', 'META', 'google', 'website', 'referral', 'calling', 'whatsapp', 'other'];
const VALID_STATUSES = ['new', 'assigned', 'contacted', 'interested', 'requirement', 'quotation', 'negotiation', 'won', 'lost'];

export default function LeadImportModal({ isOpen, onClose, salesUsers = [], onSuccess, currentUser }) {
  const [file, setFile] = useState(null);
  const [parsedRows, setParsedRows] = useState([]);
  const [defaultAssignedTo, setDefaultAssignedTo] = useState('');
  const [defaultSource, setDefaultSource] = useState('website');
  const [defaultStatus, setDefaultStatus] = useState('new');
  const [isImporting, setIsImporting] = useState(false);
  const [step, setStep] = useState('upload'); // 'upload' | 'preview'

  if (!isOpen) return null;

  // Download Sample Excel Template
  const handleDownloadSample = () => {
    const sampleData = [
      {
        'Name': 'Demo Name 1',
        'Company': 'Demo Company 1',
        'Phone': '9876543210',
        'WhatsApp': '9876543210',
        'Email': 'demo1@gmail.com',
        'City': 'Demo City 1',
        'Source': 'google',
        'Requirement': 'Demo Requirement Details 1',
        'Estimated Value': 50000,
        'Status': 'new',
      },
      {
        'Name': 'Demo Name 2',
        'Company': 'Demo Company 2',
        'Phone': '9123456789',
        'WhatsApp': '9123456789',
        'Email': 'demo2@gmail.com',
        'City': 'Demo City 2',
        'Source': 'facebook',
        'Requirement': 'Demo Requirement Details 2',
        'Estimated Value': 75000,
        'Status': 'new',
      },
    ];

    const worksheet = XLSX.utils.json_to_sheet(sampleData);
    worksheet['!cols'] = [
      { wch: 18 }, { wch: 22 }, { wch: 15 }, { wch: 15 }, { wch: 25 },
      { wch: 14 }, { wch: 14 }, { wch: 35 }, { wch: 18 }, { wch: 12 },
    ];
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Sample Import Format');
    XLSX.writeFile(workbook, 'Lead_Import_Sample_Template.xlsx');
  };

  // Smart Normalize Excel Row into Lead Schema
  const normalizeRow = (rawRow, index) => {
    const keys = Object.keys(rawRow);
    const getVal = (possibleNames) => {
      for (const p of possibleNames) {
        const foundKey = keys.find(k => k.toLowerCase().trim() === p.toLowerCase().trim());
        if (foundKey && rawRow[foundKey] !== undefined && rawRow[foundKey] !== null) {
          return String(rawRow[foundKey]).trim();
        }
      }
      return '';
    };

    const stripMetaPrefix = (val) => {
      if (!val) return '';
      return String(val).trim().replace(/^(?:l|c|as|ag|f):/i, '').trim();
    };

    const name = getVal(['name', 'client name', 'contact name', 'full name', 'full_name', 'lead name', 'customer name']);
    const company = getVal(['company', 'company name', 'organization', 'business', 'business name']);
    const rawPhone = getVal(['phone', 'mobile', 'contact', 'phone number', 'phone_number', 'mobile number', 'mobile_number', 'contact number', 'number']);
    const rawWhatsapp = getVal(['whatsapp', 'whatsapp number', 'whatsapp_number', 'wa number']) || rawPhone;
    const email = getVal(['email', 'email address', 'email_address', 'mail']);
    const city = getVal(['city', 'location', 'address', 'state']);
    const requirement = getVal(['requirement', 'notes', 'service', 'details', 'description', 'project requirement']);
    const rawVal = getVal(['estimated value', 'estimatedvalue', 'value', 'budget', 'price', 'amount']);
    const rawSrc = getVal(['source', 'lead source', 'channel']).toLowerCase();
    const rawStat = getVal(['status', 'lead status']).toLowerCase();
    const rawExternalId = stripMetaPrefix(
      getVal(['meta_lead_id', 'meta lead id', 'leadgen_id', 'external_lead_id', 'id']),
    );
    const metaLeadId = rawExternalId && !/^LEAD-/i.test(rawExternalId) ? rawExternalId : '';
    const platform = getVal(['platform', 'ad_platform']);
    const campaignId = stripMetaPrefix(getVal(['campaign_id', 'campaignid', 'campaign id']));
    const campaignName = getVal(['campaign_name', 'campaign name', 'campaign']);
    const adSetId = stripMetaPrefix(getVal(['adset_id', 'adsetid', 'adset id', 'adgroup_id']));
    const adSetName = getVal(['adset_name', 'adset name', 'adgroup_name']);
    const adId = stripMetaPrefix(getVal(['ad_id', 'adid', 'ad id']));
    const adName = getVal(['ad_name', 'ad name']);
    const formId = stripMetaPrefix(getVal(['form_id', 'form id']));
    const formName = getVal(['form_name', 'form name']);

    const cleanPhoneDigits = (val) => {
      if (!val) return '';
      const digits = String(val).replace(/\D/g, '');
      if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
      if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
      return digits.slice(0, 10);
    };

    const phone = cleanPhoneDigits(rawPhone);
    const whatsapp = cleanPhoneDigits(rawWhatsapp) || phone;

    const estimatedValue = Number(rawVal) || 0;
    const platformLower = platform.toLowerCase();
    const isFbAds = rawSrc.includes('facebook') && rawSrc.includes('ad');
    const isMetaOrFb =
      !isFbAds &&
      (rawSrc === 'meta' ||
        rawSrc === 'facebook' ||
        rawSrc === 'fb' ||
        rawSrc === 'ig' ||
        rawSrc === 'instagram' ||
        rawSrc.includes('meta') ||
        (!rawSrc && (Boolean(metaLeadId) || ['fb', 'ig', 'facebook', 'instagram', 'meta'].includes(platformLower))));
    const normalizedSrc = isFbAds ? 'Facebook Ads' : (isMetaOrFb ? 'META' : rawSrc);
    const source = VALID_SOURCES.includes(normalizedSrc) ? normalizedSrc : defaultSource;
    const status = VALID_STATUSES.includes(rawStat) ? rawStat : defaultStatus;

    return {
      _id: index + 1,
      name,
      company,
      phone,
      whatsapp,
      email,
      city,
      requirement,
      source,
      status,
      estimatedValue,
      metaLeadId,
      platform,
      campaignId,
      campaignName,
      adSetId,
      adSetName,
      adId,
      adName,
      formId,
      formName,
      assignedTo: defaultAssignedTo,
      isValid: Boolean(name && phone.length === 10),
    };
  };

  // Handle File Upload & Excel Parsing
  const handleFileUpload = (e) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    setFile(selectedFile);
    const reader = new FileReader();

    reader.onload = (event) => {
      try {
        const data = new Uint8Array(event.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonRows = XLSX.utils.sheet_to_json(worksheet, { defval: '' });

        if (jsonRows.length === 0) {
          Swal.fire({
            icon: 'warning',
            title: 'Empty File',
            text: 'The uploaded spreadsheet contains no rows of data.',
          });
          return;
        }

        const normalized = jsonRows.map((row, idx) => normalizeRow(row, idx));
        setParsedRows(normalized);
        setStep('preview');
      } catch (err) {
        console.error('Error reading Excel file:', err);
        Swal.fire({
          icon: 'error',
          title: 'Invalid File Format',
          text: 'Could not parse the uploaded file. Please use a valid .xlsx, .xls, or .csv file.',
        });
      }
    };

    reader.readAsArrayBuffer(selectedFile);
  };

  // Inline Cell Editing
  const handleCellChange = (id, field, value) => {
    setParsedRows(prev => prev.map(r => {
      if (r._id === id) {
        const updated = { ...r, [field]: value };
        updated.isValid = Boolean(updated.name || updated.phone);
        return updated;
      }
      return r;
    }));
  };

  // Remove Row from Preview
  const handleRemoveRow = (id) => {
    setParsedRows(prev => prev.filter(r => r._id !== id));
  };

  // Bulk Apply Settings
  const handleApplyDefaults = () => {
    setParsedRows(prev => prev.map(r => ({
      ...r,
      assignedTo: defaultAssignedTo || r.assignedTo,
      source: defaultSource || r.source,
      status: defaultStatus || r.status,
    })));
    Swal.fire({
      icon: 'success',
      title: 'Defaults Applied!',
      text: 'Applied staff assignment, source, and status across all preview rows.',
      timer: 1500,
      showConfirmButton: false,
    });
  };

  // Execute Bulk Import
  const handleConfirmImport = async () => {
    const validLeads = parsedRows.filter(r => r.name || r.phone);

    if (validLeads.length === 0) {
      Swal.fire({
        icon: 'warning',
        title: 'No Valid Leads',
        text: 'Please ensure at least one lead has a Name or Phone Number filled in.',
      });
      return;
    }

    try {
      setIsImporting(true);
      const payloadLeads = validLeads.map(r => ({
        name: r.name || 'Imported Prospect',
        phone: r.phone || '0000000000',
        whatsapp: r.whatsapp || r.phone || '',
        email: r.email || undefined,
        company: r.company || undefined,
        city: r.city || undefined,
        requirement: r.requirement || undefined,
        source: r.source || defaultSource || 'other',
        status: r.status || defaultStatus || 'new',
        estimatedValue: Number(r.estimatedValue) || 0,
        metaLeadId: r.metaLeadId || undefined,
        platform: r.platform || undefined,
        campaignId: r.campaignId || undefined,
        campaignName: r.campaignName || undefined,
        adSetId: r.adSetId || undefined,
        adSetName: r.adSetName || undefined,
        adId: r.adId || undefined,
        adName: r.adName || undefined,
        formId: r.formId || undefined,
        formName: r.formName || undefined,
        assignedTo: r.assignedTo || defaultAssignedTo || undefined,
      }));

      const res = await leadsAPI.importLeads(payloadLeads);
      const importedCount = res.data?.data?.importedCount || payloadLeads.length;

      Swal.fire({
        icon: 'success',
        title: 'Import Successful!',
        text: `Successfully imported ${importedCount} leads into HiveRift CRM!`,
      });

      if (onSuccess) onSuccess();
      onClose();
    } catch (err) {
      console.error('Lead Import Error:', err);
      Swal.fire({
        icon: 'error',
        title: 'Import Failed',
        text: err.response?.data?.message || 'Failed to import leads. Please check your data and retry.',
      });
    } finally {
      setIsImporting(false);
    }
  };

  const validCount = parsedRows.filter(r => r.name || r.phone).length;
  const invalidCount = parsedRows.length - validCount;

  return (
    <div
      className="modal-overlay"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1200,
        background: 'rgba(15, 23, 42, 0.75)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        boxSizing: 'border-box',
        overflowY: 'auto',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: step === 'preview' ? 1150 : 640,
          background: '#ffffff',
          borderRadius: 16,
          boxShadow: '0 25px 60px rgba(0,0,0,0.35)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          animation: 'fadeIn 0.2s ease',
          maxHeight: '92vh',
        }}
      >
        {/* Modal Header */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '16px 24px',
            background: '#1D35C7',
            color: '#ffffff',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <FileSpreadsheet size={22} color="#6382FF" />
            <div>
              <div style={{ fontSize: 16, fontWeight: 800, color: '#ffffff', letterSpacing: '-0.3px' }}>
                Bulk Import Leads (Excel / CSV)
              </div>
              <div style={{ fontSize: 11, color: '#C7D2FE', fontWeight: 600 }}>
                {step === 'upload' ? 'Upload spreadsheet file (.xlsx, .xls, .csv)' : `Parsed ${parsedRows.length} total rows from file`}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            style={{ background: 'none', border: 'none', color: '#ffffff', cursor: 'pointer', fontSize: 20 }}
          >
            ✕
          </button>
        </div>

        {/* STEP 1: UPLOAD SCREEN */}
        {step === 'upload' && (
          <div style={{ padding: '32px 28px', display: 'flex', flexDirection: 'column', gap: 24 }}>
            {/* File Drop Box */}
            <div
              style={{
                border: '2px dashed #3452FF',
                borderRadius: 14,
                background: '#F2FAF7',
                padding: '36px 20px',
                textAlign: 'center',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                position: 'relative',
              }}
            >
              <input
                type="file"
                accept=".xlsx, .xls, .csv"
                onChange={handleFileUpload}
                style={{
                  position: 'absolute',
                  inset: 0,
                  opacity: 0,
                  cursor: 'pointer',
                  width: '100%',
                  height: '100%',
                }}
              />
              <Upload size={44} color="#3452FF" style={{ margin: '0 auto 12px' }} />
              <div style={{ fontSize: 16, fontWeight: 800, color: '#1D35C7', marginBottom: 4 }}>
                Click to Browse or Drag & Drop Excel / CSV File
              </div>
              <div style={{ fontSize: 12, color: '#64748B' }}>
                Supports Microsoft Excel (.xlsx, .xls) and Comma-Separated Values (.csv)
              </div>
            </div>

            {/* Template Download Section */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '14px 18px',
                background: '#F8FAFC',
                borderRadius: 10,
                border: '1px solid #E2E8F0',
              }}
            >
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#1E293B' }}>
                  Need standard Excel column layout?
                </div>
                <div style={{ fontSize: 11.5, color: '#64748B' }}>
                  Download pre-formatted template with headers: Name, Company, Phone, Email, City, Budget, etc.
                </div>
              </div>

              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleDownloadSample}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  fontWeight: 700,
                  borderColor: '#3452FF',
                  color: '#3452FF',
                  whiteSpace: 'nowrap',
                }}
              >
                <Download size={14} /> Download Sample Template
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: INTERACTIVE PREVIEW & EDIT GRID */}
        {step === 'preview' && (
          <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
            {/* Top Toolbar: Bulk Assignments & Summary Badges */}
            <div
              style={{
                padding: '12px 20px',
                background: '#F8FAFC',
                borderBottom: '1px solid #E2E8F0',
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                {/* Default Assigned Staff Dropdown */}
                {salesUsers.length > 0 && (
                  <select
                    className="form-select"
                    style={{ fontSize: 12, padding: '4px 10px', maxWidth: 170 }}
                    value={defaultAssignedTo}
                    onChange={(e) => setDefaultAssignedTo(e.target.value)}
                  >
                    <option value="">Bulk Assign Staff...</option>
                    {salesUsers.map(u => (
                      <option key={u._id} value={u._id}>{u.name}</option>
                    ))}
                  </select>
                )}

                {/* Default Source */}
                <select
                  className="form-select"
                  style={{ fontSize: 12, padding: '4px 10px', maxWidth: 140 }}
                  value={defaultSource}
                  onChange={(e) => setDefaultSource(e.target.value)}
                >
                  {VALID_SOURCES.map(s => (
                    <option key={s} value={s}>{s.toUpperCase()}</option>
                  ))}
                </select>

                {/* Default Status */}
                <select
                  className="form-select"
                  style={{ fontSize: 12, padding: '4px 10px', maxWidth: 130 }}
                  value={defaultStatus}
                  onChange={(e) => setDefaultStatus(e.target.value)}
                >
                  {VALID_STATUSES.map(st => (
                    <option key={st} value={st}>{st.toUpperCase()}</option>
                  ))}
                </select>

                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={handleApplyDefaults}
                  style={{ fontSize: 11.5, fontWeight: 700, padding: '4px 10px' }}
                >
                  Apply Settings to All Rows
                </button>
              </div>

              {/* Status Counters */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className="badge badge-success" style={{ fontSize: 11.5, padding: '4px 10px' }}>
                  <CheckCircle size={12} style={{ marginRight: 4 }} /> {validCount} Ready to Import
                </span>
                {invalidCount > 0 && (
                  <span className="badge badge-warning" style={{ fontSize: 11.5, padding: '4px 10px' }}>
                    <AlertTriangle size={12} style={{ marginRight: 4 }} /> {invalidCount} Incomplete
                  </span>
                )}
              </div>
            </div>

            {/* Editable Preview Table */}
            <div style={{ flex: 1, overflow: 'auto', padding: '12px 16px' }}>
              <table className="table" style={{ fontSize: 12, width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: '#F1F5F9', textAlign: 'left' }}>
                    <th style={{ width: 35, padding: '8px' }}>#</th>
                    <th style={{ width: 140, padding: '8px' }}>Client Name *</th>
                    <th style={{ width: 120, padding: '8px' }}>Company</th>
                    <th style={{ width: 125, padding: '8px' }}>Phone *</th>
                    <th style={{ width: 150, padding: '8px' }}>Email</th>
                    <th style={{ width: 100, padding: '8px' }}>City</th>
                    <th style={{ width: 100, padding: '8px' }}>Budget (₹)</th>
                    <th style={{ width: 110, padding: '8px' }}>Source</th>
                    <th style={{ width: 120, padding: '8px' }}>Assign Staff</th>
                    <th style={{ width: 40, padding: '8px', textAlign: 'center' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {parsedRows.map((row, index) => {
                    const isRowValid = Boolean(row.name || row.phone);
                    return (
                      <tr
                        key={row._id}
                        style={{
                          background: !isRowValid ? '#FFFBEB' : index % 2 === 0 ? '#FFFFFF' : '#F8FAFC',
                          borderBottom: '1px solid #E2E8F0',
                        }}
                      >
                        <td style={{ padding: '6px 8px', fontWeight: 700, color: '#64748B' }}>
                          {index + 1}
                        </td>

                        {/* Name Input */}
                        <td style={{ padding: '4px 6px' }}>
                          <input
                            type="text"
                            className="form-input"
                            style={{
                              padding: '4px 8px',
                              fontSize: 12,
                              borderColor: !row.name ? '#F59E0B' : '#DCE5E1',
                              fontWeight: !row.name ? 600 : 400,
                            }}
                            placeholder="Full Name..."
                            value={row.name}
                            onChange={(e) => handleCellChange(row._id, 'name', e.target.value)}
                          />
                        </td>

                        {/* Company Input */}
                        <td style={{ padding: '4px 6px' }}>
                          <input
                            type="text"
                            className="form-input"
                            style={{ padding: '4px 8px', fontSize: 12 }}
                            placeholder="Company..."
                            value={row.company}
                            onChange={(e) => handleCellChange(row._id, 'company', e.target.value)}
                          />
                        </td>

                        {/* Phone Input */}
                        <td style={{ padding: '4px 6px' }}>
                          <input
                            type="text"
                            className="form-input"
                            style={{
                              padding: '4px 8px',
                              fontSize: 12,
                              borderColor: !row.phone ? '#F59E0B' : '#DCE5E1',
                            }}
                            placeholder="Phone Number..."
                            value={row.phone}
                            onChange={(e) => handleCellChange(row._id, 'phone', e.target.value)}
                          />
                        </td>

                        {/* Email Input */}
                        <td style={{ padding: '4px 6px' }}>
                          <input
                            type="email"
                            className="form-input"
                            style={{ padding: '4px 8px', fontSize: 12 }}
                            placeholder="Email address..."
                            value={row.email}
                            onChange={(e) => handleCellChange(row._id, 'email', e.target.value)}
                          />
                        </td>

                        {/* City Input */}
                        <td style={{ padding: '4px 6px' }}>
                          <input
                            type="text"
                            className="form-input"
                            style={{ padding: '4px 8px', fontSize: 12 }}
                            placeholder="City..."
                            value={row.city}
                            onChange={(e) => handleCellChange(row._id, 'city', e.target.value)}
                          />
                        </td>

                        {/* Budget Input */}
                        <td style={{ padding: '4px 6px' }}>
                          <input
                            type="number"
                            className="form-input"
                            style={{ padding: '4px 8px', fontSize: 12 }}
                            placeholder="₹ Value..."
                            value={row.estimatedValue || ''}
                            onChange={(e) => handleCellChange(row._id, 'estimatedValue', e.target.value)}
                          />
                        </td>

                        {/* Source Select */}
                        <td style={{ padding: '4px 6px' }}>
                          <select
                            className="form-select"
                            style={{ padding: '4px 6px', fontSize: 11.5 }}
                            value={row.source}
                            onChange={(e) => handleCellChange(row._id, 'source', e.target.value)}
                          >
                            {VALID_SOURCES.map(s => (
                              <option key={s} value={s}>{s}</option>
                            ))}
                          </select>
                        </td>

                        {/* Assigned Staff Select */}
                        <td style={{ padding: '4px 6px' }}>
                          {salesUsers.length > 0 ? (
                            <select
                              className="form-select"
                              style={{ padding: '4px 6px', fontSize: 11.5 }}
                              value={row.assignedTo || ''}
                              onChange={(e) => handleCellChange(row._id, 'assignedTo', e.target.value)}
                            >
                              <option value="">Unassigned</option>
                              {salesUsers.map(u => (
                                <option key={u._id} value={u._id}>{u.name}</option>
                              ))}
                            </select>
                          ) : (
                            <span style={{ fontSize: 11, color: '#94A3B8' }}>Default</span>
                          )}
                        </td>

                        {/* Delete Row Button */}
                        <td style={{ padding: '4px 6px', textAlign: 'center' }}>
                          <button
                            type="button"
                            onClick={() => handleRemoveRow(row._id)}
                            style={{
                              background: 'none',
                              border: 'none',
                              color: '#EF4444',
                              cursor: 'pointer',
                              padding: 4,
                            }}
                            title="Remove row from import preview"
                          >
                            <Trash2 size={15} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Bottom Actions Footer */}
            <div
              style={{
                padding: '14px 24px',
                background: '#FFFFFF',
                borderTop: '1px solid #E2E8F0',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setFile(null);
                  setParsedRows([]);
                  setStep('upload');
                }}
                disabled={isImporting}
              >
                ← Choose Another File
              </button>

              <div style={{ display: 'flex', gap: 12 }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={onClose}
                  disabled={isImporting}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleConfirmImport}
                  disabled={isImporting || validCount === 0}
                  style={{
                    background: '#3452FF',
                    color: '#ffffff',
                    fontWeight: 800,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <Check size={16} />
                  {isImporting ? 'Importing Leads...' : `Confirm & Import ${validCount} Leads`}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
