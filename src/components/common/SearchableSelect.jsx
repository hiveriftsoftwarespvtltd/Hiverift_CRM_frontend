import { useState, useRef, useEffect } from 'react';
import { Search, ChevronDown, X, User, Phone, Mail, Tag, Check, Plus } from 'lucide-react';
 
export default function SearchableSelect({
  options = [],
  value = '',
  onChange,
  placeholder = '-- Select Sales Lead --',
  searchPlaceholder = 'Search lead by name, phone, email or company...',
  emptyMessage = 'No matching lead found',
  allowCustom = false,
  customPlaceholder = 'Use custom project',
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const containerRef = useRef(null);
  const searchInputRef = useRef(null);

  // Find currently selected item
  const selectedOption = options.find((opt) => opt._id === value) || (value ? { _id: value, name: value } : null);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Auto focus search input when opened
  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isOpen]);

  // Filter options based on search term
  const filteredOptions = options.filter((opt) => {
    if (!searchTerm.trim()) return true;
    const term = searchTerm.toLowerCase().trim();
    const name = (opt.name || '').toLowerCase();
    const company = (opt.company || '').toLowerCase();
    const phone = (opt.phone || '').toLowerCase();
    const whatsapp = (opt.whatsapp || '').toLowerCase();
    const email = (opt.email || '').toLowerCase();
    const leadId = (opt.leadId || '').toLowerCase();
    const clientId = (opt.clientId || opt.clientNo || '').toLowerCase();
    const projectId = (opt.projectId || '').toLowerCase();
    const department = (opt.department || '').toLowerCase();
    const role = (opt.role || '').toLowerCase();

    const cleanTerm = term.replace(/\D/g, '');
    const cleanPhone = phone.replace(/\D/g, '');
    const cleanWhatsapp = whatsapp.replace(/\D/g, '');

    const matchesText =
      name.includes(term) ||
      company.includes(term) ||
      phone.includes(term) ||
      whatsapp.includes(term) ||
      email.includes(term) ||
      leadId.includes(term) ||
      clientId.includes(term) ||
      projectId.includes(term) ||
      department.includes(term) ||
      role.includes(term);

    const matchesCleanPhone =
      cleanTerm.length >= 3 &&
      (cleanPhone.includes(cleanTerm) || cleanWhatsapp.includes(cleanTerm));

    return matchesText || matchesCleanPhone;
  });

  const handleSelect = (id) => {
    onChange(id);
    setIsOpen(false);
    setSearchTerm('');
  };

  const handleClear = (e) => {
    e.stopPropagation();
    onChange('');
    setSearchTerm('');
  };

  return (
    <div ref={containerRef} style={{ position: 'relative', width: '100%', fontFamily: 'inherit' }}>
      {/* Selected Box / Toggle Button */}
      <div
        onClick={() => setIsOpen(!isOpen)}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '7px 12px',
          border: isOpen ? '1.5px solid #3452FF' : '1px solid #cbd5e1',
          borderRadius: 6,
          background: '#ffffff',
          cursor: 'pointer',
          fontSize: 13,
          fontWeight: selectedOption ? 600 : 400,
          color: selectedOption ? '#0f172a' : '#64748b',
          boxShadow: isOpen ? '0 0 0 3px rgba(52, 82, 255, 0.15)' : 'none',
          transition: 'all 0.15s ease-in-out',
          userSelect: 'none',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis', flex: 1 }}>
          <Search size={15} style={{ color: '#3452FF', flexShrink: 0 }} />
          {selectedOption ? (
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
              <strong>{selectedOption.name}</strong>
              {selectedOption.company ? ` (${selectedOption.company})` : ''}
              {selectedOption.projectId ? ` (${selectedOption.projectId})` : ''}
              {selectedOption.phone ? ` - ${selectedOption.phone}` : selectedOption.email ? ` - ${selectedOption.email}` : ''}
            </span>
          ) : (
            <span style={{ color: '#64748b' }}>{placeholder}</span>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
          {selectedOption && (
            <button
              type="button"
              onClick={handleClear}
              title="Clear selection"
              style={{
                border: 'none',
                background: '#e2e8f0',
                borderRadius: '50%',
                width: 18,
                height: 18,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: '#475569',
                padding: 0,
              }}
            >
              <X size={12} />
            </button>
          )}
          <ChevronDown
            size={16}
            style={{
              color: '#64748b',
              transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
              transition: 'transform 0.2s ease',
            }}
          />
        </div>
      </div>

      {/* Floating Searchable Dropdown Popup */}
      {isOpen && (
        <div
          style={{
            position: 'absolute',
            top: 'calc(100% + 4px)',
            left: 0,
            right: 0,
            zIndex: 99999,
            background: '#ffffff',
            border: '1px solid #cbd5e1',
            borderRadius: 8,
            boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.2), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
            overflow: 'hidden',
          }}
        >
          {/* Search Bar Input Box */}
          <div style={{ padding: '8px 10px', borderBottom: '1px solid #e2e8f0', background: '#f8fafc', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Search size={15} style={{ color: '#3452FF', flexShrink: 0 }} />
            <input
              ref={searchInputRef}
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={searchPlaceholder}
              style={{
                width: '100%',
                border: 'none',
                background: 'transparent',
                outline: 'none',
                fontSize: 13,
                color: '#0f172a',
                padding: '4px 0',
                fontWeight: 500,
              }}
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: '#94a3b8', padding: 2 }}
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* Options List */}
          <div style={{ maxHeight: 240, overflowY: 'auto', padding: '4px 0' }}>
            {allowCustom && searchTerm.trim() && (
              <div
                onClick={() => handleSelect(searchTerm.trim())}
                style={{
                  padding: '9px 12px',
                  cursor: 'pointer',
                  background: '#EEF2FF',
                  color: '#2440EB',
                  fontWeight: 600,
                  fontSize: 13,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  borderBottom: '1px solid #DBEAFE',
                }}
              >
                <span className="flex items-center gap-1">
                  <Plus size={14} className="text-indigo-700" />
                  {customPlaceholder}: "<strong>{searchTerm.trim()}</strong>"
                </span>
              </div>
            )}
            {filteredOptions.length === 0 && !allowCustom ? (
              <div style={{ padding: '16px', textAlign: 'center', color: '#94a3b8', fontSize: 13 }}>
                {emptyMessage}
              </div>
            ) : (
              filteredOptions.map((opt) => {
                const isSelected = opt._id === value;
                return (
                  <div
                    key={opt._id}
                    onClick={() => handleSelect(opt._id)}
                    style={{
                      padding: '8px 12px',
                      cursor: 'pointer',
                      background: isSelected ? '#EEF2FF' : 'transparent',
                      color: isSelected ? '#3452FF' : '#1e293b',
                      fontWeight: isSelected ? 600 : 400,
                      fontSize: 13,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      borderBottom: '1px solid #f8fafc',
                      transition: 'background 0.1s ease',
                    }}
                    onMouseEnter={(e) => {
                      if (!isSelected) e.currentTarget.style.background = '#f1f5f9';
                    }}
                    onMouseLeave={(e) => {
                      if (!isSelected) e.currentTarget.style.background = 'transparent';
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                        <User size={13} style={{ color: '#3452FF' }} />
                        <span>{opt.name || 'Unnamed'}</span>
                        {opt.company && (
                          <span style={{ fontSize: 11, fontWeight: 500, color: '#475569', background: '#e2e8f0', padding: '1px 6px', borderRadius: 4 }}>
                            {opt.company}
                          </span>
                        )}
                        {(opt.department || opt.role) && !opt.company && (
                          <span style={{ fontSize: 11, fontWeight: 500, color: '#0369a1', background: '#e0f2fe', padding: '1px 6px', borderRadius: 4, textTransform: 'capitalize' }}>
                            {opt.role ? `${opt.role} • ` : ''}{opt.department || 'General'}
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: 11, color: '#64748b', marginTop: 3, display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
                        {opt.phone && (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                            <Phone size={12} style={{ color: '#3452FF' }} /> {opt.phone}
                          </span>
                        )}
                        {opt.email && (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                            <Mail size={12} style={{ color: '#0284c7' }} /> {opt.email}
                          </span>
                        )}
                        {(opt.leadId || opt.clientId || opt.clientNo || opt.projectId) && (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                            <Tag size={12} style={{ color: '#7c3aed' }} /> {opt.leadId || opt.clientId || opt.clientNo || opt.projectId}
                          </span>
                        )}
                      </div>
                    </div>
                    {isSelected && <Check size={16} style={{ color: '#3452FF', flexShrink: 0, marginLeft: 8 }} />}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
