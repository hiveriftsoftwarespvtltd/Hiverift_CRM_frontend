import React, { useState, useEffect } from 'react';
import {
  X,
  Send,
  Copy,
  CheckCircle2,
  ExternalLink,
  ShieldCheck,
  CreditCard,
  Clock,
  AlertTriangle,
  RotateCcw,
  Sparkles,
  Info,
} from 'lucide-react';
import {
  ALL_META_TEMPLATES,
  META_PAYMENT_TEMPLATES,
  META_LEAD_TEMPLATES,
  TEMPLATE_GROUPS,
  interpolateTemplate,
} from './metaPaymentTemplates';
import { metaAPI } from '../../api';
import Swal from 'sweetalert2';

export default function MetaPaymentTemplatesModal({
  isOpen,
  onClose,
  activeLead,
  onTemplateSent,
  onInsertToInput,
  initialGroup = 'all',
  initialTemplate = null,
}) {
  const [selectedGroup, setSelectedGroup] = useState(initialGroup || 'all');
  const [selectedTemplate, setSelectedTemplate] = useState(initialTemplate || ALL_META_TEMPLATES[0]);
  const [variableValues, setVariableValues] = useState({});
  const [sending, setSending] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // When modal opens or initialGroup/initialTemplate change, sync selection
  useEffect(() => {
    if (isOpen) {
      if (initialTemplate) {
        setSelectedTemplate(initialTemplate);
        if (initialTemplate.group) setSelectedGroup(initialTemplate.group);
      } else if (initialGroup) {
        setSelectedGroup(initialGroup);
        if (initialGroup !== 'all') {
          const firstInGroup = ALL_META_TEMPLATES.find((t) => t.group === initialGroup);
          if (firstInGroup) setSelectedTemplate(firstInGroup);
        }
      }
    }
  }, [isOpen, initialGroup, initialTemplate]);

  // When activeLead or selectedTemplate changes, prefill variables
  useEffect(() => {
    if (!selectedTemplate) return;
    const initialVals = {};
    const leadName = (activeLead?.name || activeLead?.displayName || '').trim();

    selectedTemplate.variables.forEach((v, index) => {
      if ((index === 0 || v.autoFill === 'name') && leadName && leadName !== '-' && leadName !== '--') {
        initialVals[v.key] = leadName;
      } else {
        initialVals[v.key] = v.default || '';
      }
    });

    setVariableValues(initialVals);
  }, [selectedTemplate, activeLead]);

  if (!isOpen) return null;

  const filteredTemplates = ALL_META_TEMPLATES.filter((t) => {
    const matchesGroup = selectedGroup === 'all' || t.group === selectedGroup;
    const matchesSearch =
      t.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.purpose.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesGroup && matchesSearch;
  });

  const getParametersArray = () => {
    if (!selectedTemplate) return [];
    return selectedTemplate.variables.map((v) => variableValues[v.key] || '');
  };

  const renderedBody = selectedTemplate
    ? interpolateTemplate(selectedTemplate.templateBody, getParametersArray())
    : '';

  const handleSendMetaTemplate = async () => {
    const phone = activeLead?.whatsapp || activeLead?.phone;
    if (!phone) {
      Swal.fire({
        icon: 'error',
        title: 'Missing Phone Number',
        text: 'This lead does not have a valid WhatsApp phone number.',
      });
      return;
    }

    const paramsArray = getParametersArray();
    const missing = selectedTemplate.variables.find((v) => !variableValues[v.key]?.trim());
    if (missing) {
      Swal.fire({
        icon: 'warning',
        title: 'Missing Variable',
        text: `Please enter a value for "${missing.label}".`,
      });
      return;
    }

    setSending(true);
    try {
      const res = await metaAPI.sendWhatsAppTemplate({
        phone,
        templateName: selectedTemplate.name,
        templateLanguage: 'en',
        parameters: paramsArray,
        leadId: activeLead?._id || activeLead?.leadId,
        renderedMessage: renderedBody + (selectedTemplate.buttonText ? `\n\n[Button: ${selectedTemplate.buttonText} -> ${selectedTemplate.buttonUrl}]` : ''),
      });

      if (res.data?.success) {
        Swal.fire({
          icon: 'success',
          title: 'Template Sent Successfully!',
          text: `Template "${selectedTemplate.title}" was delivered to ${phone} via Meta WhatsApp Cloud API.`,
          timer: 2200,
          showConfirmButton: false,
        });
        if (onTemplateSent) {
          onTemplateSent(res.data.data);
        }
        onClose();
      } else {
        throw new Error(res.data?.message || 'Meta API returned an error');
      }
    } catch (err) {
      console.error('Failed to send WhatsApp template:', err);
      const errMsg = err.response?.data?.message || err.message || '';
      if (errMsg.includes('132001') || errMsg.includes('translation') || errMsg.includes('not exist') || errMsg.includes('PENDING')) {
        const result = await Swal.fire({
          icon: 'info',
          title: 'Template Under Meta Review',
          text: `This template is currently under review by Meta for your phone number. Would you like to copy the formatted message with the Razorpay payment link directly to your composer to send it right away?`,
          showCancelButton: true,
          confirmButtonText: 'Yes, Insert to Composer',
          cancelButtonText: 'Cancel',
          confirmButtonColor: '#3452FF',
        });
        if (result.isConfirmed) {
          handleInsertToInput();
        }
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Failed to Send Template',
          text: errMsg || 'Error communicating with Meta WhatsApp Cloud API',
        });
      }
    } finally {
      setSending(false);
    }
  };

  const handleInsertToInput = () => {
    let fullText = renderedBody;
    if (selectedTemplate.buttonText && selectedTemplate.buttonUrl) {
      fullText += `\n\nPayment Link: ${selectedTemplate.buttonUrl}`;
    }
    if (onInsertToInput) {
      onInsertToInput(fullText);
    }
    onClose();
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        background: 'rgba(7, 9, 15, 0.75)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 980,
          maxHeight: '92vh',
          background: '#FFFFFF',
          borderRadius: 16,
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.35)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          border: '1px solid #E2E8F0',
        }}
      >
        {/* Header */}
        <div
          style={{
            background: 'linear-gradient(135deg, #07090F 0%, #0F172A 54%, #1D35C7 86%, #3452FF 100%)',
            padding: '16px 24px',
            color: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 10,
                background: 'rgba(52, 82, 255, 0.22)',
                border: '1px solid rgba(99, 130, 255, 0.45)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#6382FF',
              }}
            >
              <CreditCard size={22} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <h3 style={{ margin: 0, fontSize: 17, fontWeight: 800, letterSpacing: '-0.02em', color: '#FFFFFF' }}>
                  Meta Verified WhatsApp Payment Templates
                </h3>
                <span
                  style={{
                    background: '#3452FF',
                    color: '#FFFFFF',
                    fontSize: 10.5,
                    fontWeight: 800,
                    padding: '2px 8px',
                    borderRadius: 12,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4,
                  }}
                >
                  <CheckCircle2 size={11} /> Meta Active
                </span>
              </div>
              <p style={{ margin: '3px 0 0', fontSize: 12, color: '#C7D2FE' }}>
                HiveRift Softwares Pvt. Ltd. • Official Meta Approved Templates (Lead Follow-up & Utility)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'rgba(255, 255, 255, 0.1)',
              border: 'none',
              borderRadius: 8,
              width: 34,
              height: 34,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
              cursor: 'pointer',
              transition: 'background 0.2s',
            }}
            title="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Lead Context Bar */}
        <div
          style={{
            background: '#F5F7FF',
            borderBottom: '1px solid #EEF2FF',
            padding: '8px 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: 12,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <span style={{ color: '#1D35C7', fontWeight: 600 }}>
              Recipient: <strong style={{ color: '#0F172A' }}>{activeLead?.name || activeLead?.displayName || 'Customer'}</strong>
            </span>
            <span style={{ color: '#1D35C7', fontWeight: 600 }}>
              WhatsApp Phone:{' '}
              <strong style={{ color: '#0F172A' }}>{activeLead?.whatsapp || activeLead?.phone || 'No phone'}</strong>
            </span>
          </div>
          <span style={{ color: '#2440EB', fontSize: 11, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}>
            <ShieldCheck size={13} /> Utility Category: Bypasses 24-hr session window
          </span>
        </div>

        {/* Modal Body: Left column template list, right column form & preview */}
        <div style={{ display: 'flex', flex: 1, minHeight: 0, overflow: 'hidden' }}>
          {/* Left Column: Template List */}
          <div
            style={{
              width: 320,
              borderRight: '1px solid #E2E8F0',
              display: 'flex',
              flexDirection: 'column',
              background: '#F8FAFC',
            }}
          >
            {/* Search & Groups */}
            <div style={{ padding: 12, borderBottom: '1px solid #E2E8F0', spaceY: 8 }}>
              <input
                type="text"
                placeholder={`Search ${ALL_META_TEMPLATES.length} templates...`}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  width: '100%',
                  padding: '7px 12px',
                  fontSize: 12,
                  borderRadius: 8,
                  border: '1px solid #CBD5E1',
                  background: '#FFFFFF',
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
              />
              <div
                style={{
                  display: 'flex',
                  gap: 4,
                  overflowX: 'auto',
                  marginTop: 8,
                  paddingBottom: 2,
                }}
              >
                {TEMPLATE_GROUPS.map((g) => (
                  <button
                    key={g.id}
                    onClick={() => setSelectedGroup(g.id)}
                    style={{
                      padding: '4px 8px',
                      fontSize: 10.5,
                      fontWeight: 700,
                      borderRadius: 6,
                      border: 'none',
                      cursor: 'pointer',
                      whiteSpace: 'nowrap',
                      background: selectedGroup === g.id ? '#1D35C7' : '#E2E8F0',
                      color: selectedGroup === g.id ? '#FFFFFF' : '#475569',
                    }}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Template Items Scroll */}
            <div style={{ flex: 1, overflowY: 'auto', padding: 8 }}>
              {filteredTemplates.map((tpl) => {
                const isSelected = selectedTemplate?.id === tpl.id;
                return (
                  <div
                    key={tpl.id}
                    onClick={() => setSelectedTemplate(tpl)}
                    style={{
                      padding: '10px 12px',
                      marginBottom: 6,
                      borderRadius: 10,
                      cursor: 'pointer',
                      background: isSelected ? '#EEF2FF' : '#FFFFFF',
                      border: `1.5px solid ${isSelected ? '#3452FF' : '#E2E8F0'}`,
                      transition: 'all 0.15s ease',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                      <span
                        style={{
                          fontSize: 12.5,
                          fontWeight: 700,
                          color: isSelected ? '#1D35C7' : '#1E293B',
                        }}
                      >
                        {tpl.title}
                      </span>
                      <span
                        style={{
                          fontSize: 9.5,
                          fontWeight: 800,
                          textTransform: 'uppercase',
                          padding: '2px 6px',
                          borderRadius: 4,
                          background: isSelected ? '#3452FF' : '#E2E8F0',
                          color: isSelected ? '#FFFFFF' : '#64748B',
                        }}
                      >
                        {tpl.badge}
                      </span>
                    </div>
                    <div
                      style={{
                        fontSize: 11,
                        color: '#64748B',
                        lineHeight: 1.35,
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}
                    >
                      {tpl.purpose}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Variable Form & Live WhatsApp Preview */}
          <div
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              overflowY: 'auto',
              padding: 20,
              background: '#FFFFFF',
            }}
          >
            {selectedTemplate && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {/* Template Title & Metadata */}
                <div
                  style={{
                    padding: '12px 16px',
                    borderRadius: 10,
                    background: '#F8FAFC',
                    border: '1px solid #E2E8F0',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <div>
                    <h4 style={{ margin: 0, fontSize: 15, fontWeight: 800, color: '#0F172A' }}>
                      {selectedTemplate.title}
                    </h4>
                    <span style={{ fontSize: 11, color: '#64748B' }}>
                      Meta Template: <code style={{ color: '#1D35C7', fontWeight: 700 }}>{selectedTemplate.name}</code> • Category: Utility • Lang: English
                    </span>
                  </div>
                  {selectedTemplate.buttonText && (
                    <span
                      style={{
                        fontSize: 11,
                        background: '#EFF6FF',
                        color: '#1D4ED8',
                        padding: '4px 8px',
                        borderRadius: 6,
                        border: '1px solid #BFDBFE',
                        fontWeight: 700,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 4,
                      }}
                    >
                      <ExternalLink size={12} /> Button: {selectedTemplate.buttonText}
                    </span>
                  )}
                </div>

                <div className="crm-grid-2-responsive" style={{ gap: 16 }}>
                  {/* Variables Inputs */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: '#334155', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                      Template Variables
                    </div>
                    {selectedTemplate.variables.map((v, idx) => (
                      <div key={v.key}>
                        <label
                          style={{
                            display: 'block',
                            fontSize: 11.5,
                            fontWeight: 700,
                            color: '#475569',
                            marginBottom: 4,
                          }}
                        >
                          <span
                            style={{
                              display: 'inline-block',
                              background: '#3452FF',
                              color: '#FFFFFF',
                              borderRadius: 4,
                              padding: '1px 5px',
                              fontSize: 10,
                              marginRight: 6,
                            }}
                          >
                            &#123;&#123;{idx + 1}&#125;&#125;
                          </span>
                          {v.label}
                        </label>
                        <input
                          type="text"
                          value={variableValues[v.key] ?? ''}
                          onChange={(e) =>
                            setVariableValues({ ...variableValues, [v.key]: e.target.value })
                          }
                          placeholder={v.placeholder}
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            fontSize: 13,
                            borderRadius: 8,
                            border: '1px solid #CBD5E1',
                            outline: 'none',
                            boxSizing: 'border-box',
                          }}
                        />
                      </div>
                    ))}

                    <div
                      style={{
                        padding: '10px 12px',
                        background: '#FEF3C7',
                        borderRadius: 8,
                        border: '1px solid #FDE68A',
                        fontSize: 11,
                        color: '#92400E',
                        marginTop: 4,
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: 6,
                      }}
                    >
                      <Info size={14} style={{ flexShrink: 0, marginTop: 1 }} />
                      <span>
                        Values are mapped directly to Meta's parameters. Customer will receive this official template message on WhatsApp.
                      </span>
                    </div>
                  </div>

                  {/* Live WhatsApp Preview */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: '#334155', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                      Live WhatsApp Preview
                    </div>
                    <div
                      style={{
                        background: '#E5DDD5',
                        backgroundImage: 'radial-gradient(#cfc5b8 1px, transparent 1px)',
                        backgroundSize: '16px 16px',
                        borderRadius: 12,
                        padding: 16,
                        minHeight: 250,
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'center',
                      }}
                    >
                      {/* Chat Bubble */}
                      <div
                        style={{
                          background: '#FFFFFF',
                          borderRadius: '10px 10px 10px 0px',
                          padding: '12px 14px',
                          boxShadow: '0 1px 2px rgba(0,0,0,0.15)',
                          maxWidth: '92%',
                        }}
                      >
                        <div
                          style={{
                            fontSize: 13,
                            color: '#111827',
                            whiteSpace: 'pre-wrap',
                            lineHeight: 1.5,
                            fontFamily: 'system-ui, -apple-system, sans-serif',
                          }}
                        >
                          {renderedBody}
                        </div>

                        {/* Meta Action Button */}
                        {selectedTemplate.buttonText && (
                          <div
                            style={{
                              marginTop: 12,
                              paddingTop: 8,
                              borderTop: '1px solid #E5E7EB',
                            }}
                          >
                            <div
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: 6,
                                padding: '8px 12px',
                                background: '#F9FAFB',
                                border: '1px solid #E5E7EB',
                                borderRadius: 8,
                                color: '#0284C7',
                                fontSize: 12.5,
                                fontWeight: 700,
                              }}
                            >
                              <ExternalLink size={14} />
                              {selectedTemplate.buttonText}
                            </div>
                            <div style={{ fontSize: 9.5, color: '#9CA3AF', textAlign: 'center', marginTop: 4 }}>
                              Razorpay: {selectedTemplate.buttonUrl}
                            </div>
                          </div>
                        )}

                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'flex-end',
                            alignItems: 'center',
                            gap: 4,
                            marginTop: 6,
                            fontSize: 10,
                            color: '#9CA3AF',
                          }}
                        >
                          <span>Just now</span>
                          <CheckCircle2 size={12} style={{ color: '#3452FF' }} />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Modal Footer Actions */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    paddingTop: 16,
                    borderTop: '1px solid #E2E8F0',
                    marginTop: 8,
                  }}
                >
                  <button
                    type="button"
                    onClick={handleInsertToInput}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                      padding: '9px 16px',
                      borderRadius: 8,
                      border: '1px solid #CBD5E1',
                      background: '#FFFFFF',
                      color: '#334155',
                      fontSize: 13,
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    <Copy size={15} /> Insert Text to Composer
                  </button>

                  <div style={{ display: 'flex', gap: 10 }}>
                    <button
                      type="button"
                      onClick={onClose}
                      style={{
                        padding: '9px 18px',
                        borderRadius: 8,
                        border: '1px solid #E2E8F0',
                        background: '#F1F5F9',
                        color: '#475569',
                        fontSize: 13,
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleSendMetaTemplate}
                      disabled={sending}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        padding: '9px 20px',
                        borderRadius: 8,
                        border: 'none',
                        background: 'linear-gradient(135deg, #3452FF 0%, #3452FF 100%)',
                        color: '#FFFFFF',
                        fontSize: 13,
                        fontWeight: 700,
                        cursor: sending ? 'not-allowed' : 'pointer',
                        opacity: sending ? 0.7 : 1,
                        boxShadow: '0 4px 12px rgba(52, 82, 255, 0.3)',
                      }}
                    >
                      {sending ? (
                        <>
                          <div className="loading-spinner-sm" style={{ width: 14, height: 14 }} /> Sending via Meta...
                        </>
                      ) : (
                        <>
                          <Send size={15} /> Send Official Meta Template
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

