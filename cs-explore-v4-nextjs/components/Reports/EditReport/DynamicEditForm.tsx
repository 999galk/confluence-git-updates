'use client';

import { useState, useEffect, useMemo } from 'react';
import debounce from 'lodash.debounce';

/* -------------------- Helpers -------------------- */
function toStringArray(v: any): string[] {
  if (Array.isArray(v)) return v.map(String);
  if (v == null || v === '') return [];
  return String(v)
    .split(/[^\w-]+/g)
    .map(s => s.trim())
    .filter(Boolean);
}

function todayLocalYMD() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function toYMD(value: any): string | '' {
  if (!value) return '';
  if (typeof value === 'string') {
    // ISO with time → take date part
    if (/^\d{4}-\d{2}-\d{2}T/.test(value)) return value.slice(0, 10);
    // Already YYYY-MM-DD
    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
    // MM/DD/YYYY → convert
    const md = value.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (md) {
      const [_, mm, dd, yyyy] = md;
      return `${yyyy}-${mm.padStart(2, '0')}-${dd.padStart(2, '0')}`;
    }
  }
  // Fallback: Date parse then format local Y-M-D
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/* -------------------- Async Project Select -------------------- */
/**
 * - Edit mode: preselects current project (fetches label by ID if needed), shows loader, supports debounced search
 * - New mode: search-first (type → results → pick)
 * - Always shows labels as "Name [ID: 123]"
 */
type AsyncProjectSelectProps = {
  name: string;
  value: string | number | null | undefined;
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  editMode: boolean;
  initialProjectName?: string | null;
  projectsHint?: any[]; // optional array of {id,name/...}
  searchUrl?: string;
  fetchByIdUrls?: string[];
};

function AsyncProjectSelect({
  name,
  value,
  onChange,
  editMode,
  initialProjectName = null,
  projectsHint = [],
  searchUrl = '/api/cs-project/get-projects',
  fetchByIdUrls,
}: AsyncProjectSelectProps) {
  const selectedId = value != null && value !== '' ? String(value) : '';
  const [resolvedOption, setResolvedOption] = useState<{ id: string; label: string } | null>(null);
  const [results, setResults] = useState<{ id: string; label: string }[]>([]);
  const [loadingSearch, setLoadingSearch] = useState(false);
  const [loadingCurrent, setLoadingCurrent] = useState(false);

  const idUrls = (fetchByIdUrls && fetchByIdUrls.length
    ? fetchByIdUrls
    : [
      `${searchUrl}?id=${encodeURIComponent(selectedId)}`,
      `/api/cs-project/get-project?projectId=${encodeURIComponent(selectedId)}`,
      // final fallback will be term search below
    ]) as string[];

  const makeLabel = (rawName: any, id: string) => {
    const base = String(rawName ?? '').replace(/\s*\[ID:\s*.+?\]\s*$/i, '').trim();
    return base ? `${base} [ID: ${id}]` : `Project [ID: ${id}]`;
  };

  // Resolve current project (EDIT)
  useEffect(() => {
    let cancelled = false;

    const resolveCurrent = async () => {
      if (!editMode || !selectedId) {
        setResolvedOption(null);
        setLoadingCurrent(false);
        return;
      }

      // 1) if we already have the name
      if (initialProjectName) {
        setResolvedOption({ id: selectedId, label: makeLabel(initialProjectName, selectedId) });
        return;
      }

      // 2) try hint list
      const fromHint = Array.isArray(projectsHint)
        ? projectsHint.find((p: any) => String(p.id ?? p.value) === selectedId)
        : null;
      if (fromHint) {
        const name = fromHint.name ?? fromHint.project_name ?? fromHint.label;
        setResolvedOption({ id: selectedId, label: makeLabel(name, selectedId) });
        return;
      }

      // 3) network lookups
      setLoadingCurrent(true);

      // try id endpoints
      for (const url of idUrls) {
        try {
          const res = await fetch(url);
          if (!res.ok) continue;
          const json = await res.json();

          let foundId: string | null = null;
          let foundName: string | null = null;

          if (json?.project?.id) {
            const p = json.project;
            foundId = String(p.id);
            foundName = String(p.name || p.project_name || p.label || '');
          } else {
            const arr = json?.projects ?? json?.data ?? json?.options ?? [];
            if (Array.isArray(arr)) {
              const p = arr.find((x: any) => String(x.id ?? x.value) === selectedId);
              if (p) {
                foundId = String(p.id ?? p.value);
                foundName = String(p.name ?? p.project_name ?? p.label ?? '');
              }
            }
          }

          if (foundId) {
            if (!cancelled) setResolvedOption({ id: foundId, label: makeLabel(foundName, foundId) });
            setLoadingCurrent(false);
            return;
          }
        } catch {
          // try next
        }
      }

      // final fallback: search by id as term
      try {
        const res = await fetch(`${searchUrl}?term=${encodeURIComponent(selectedId)}`);
        if (res.ok) {
          const json = await res.json();
          const arr = json?.projects ?? json?.data ?? json?.options ?? [];
          const p = Array.isArray(arr) ? arr.find((x: any) => String(x.id ?? x.value) === selectedId) : null;
          if (p) {
            const pid = String(p.id ?? p.value);
            const pname = String(p.name ?? p.project_name ?? p.label ?? '');
            if (!cancelled) setResolvedOption({ id: pid, label: makeLabel(pname, pid) });
            setLoadingCurrent(false);
            return;
          }
        }
      } catch {
        // ignore
      }

      if (!cancelled) {
        setResolvedOption({ id: selectedId, label: makeLabel(null, selectedId) });
        setLoadingCurrent(false);
      }
    };

    resolveCurrent();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editMode, selectedId, initialProjectName, Array.isArray(projectsHint) ? projectsHint.length : 0]);

  // Search
  const fetchProjects = async (term: string) => {
    if (!term || term.trim().length < 2) {
      setResults([]);
      return;
    }
    setLoadingSearch(true);
    try {
      const res = await fetch(`${searchUrl}?term=${encodeURIComponent(term)}`);
      const json = await res.json();
      const arr = json.projects || json.data || json.options || [];
      const normalized = arr
        .map((p: any) => {
          const id = String(p.id ?? p.value);
          const name = p.name ?? p.project_name ?? p.label;
          return { id, label: makeLabel(name, id) };
        })
        .slice(0, 25);
      setResults(normalized);
    } catch (e) {
      console.error('[project search] failed', e);
      setResults([]);
    } finally {
      setLoadingSearch(false);
    }
  };

  const debouncedSearch = useMemo(() => debounce(fetchProjects, 350), []);

  if (editMode) {
    const optionsToShow = results.length > 0 ? results : resolvedOption ? [resolvedOption] : [];

    return (
      <div>
        <div className="flex items-center gap-2 mb-2">
          <input
            type="text"
            placeholder="Search project (type at least 2 chars)…"
            className="form-input w-full border rounded px-3 py-2"
            onChange={(e) => debouncedSearch(e.target.value)}
          />
          {(loadingSearch || loadingCurrent) && (
            <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24" aria-label="Loading">
              <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" opacity="0.25" />
              <path d="M22 12a10 10 0 0 1-10 10" fill="none" stroke="currentColor" strokeWidth="4" />
            </svg>
          )}
        </div>

        {loadingCurrent && results.length === 0 ? (
          <select className="form-select w-full border rounded px-3 py-2 bg-gray-50 text-gray-500" disabled>
            <option>Loading current project…</option>
          </select>
        ) : (
          <select
            name={name}
            value={selectedId}
            onChange={onChange}
            className="form-select w-full border rounded px-3 py-2"
          >
            {!selectedId && <option value="">Select a project</option>}
            {optionsToShow.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
        )}

        {/* Keep value stable even while resolving */}
        <input type="hidden" name={name} value={selectedId} />
      </div>
    );
  }

  // New-mode: search-first
  return (
    <div>
      <div className="flex items-center gap-2 mb-2">
        <input
          type="text"
          placeholder="Search project..."
          className="form-input w-full border rounded px-3 py-2"
          onChange={(e) => debouncedSearch(e.target.value)}
        />
        {loadingSearch && (
          <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24" aria-label="Loading">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" opacity="0.25" />
            <path d="M22 12a10 10 0 0 1-10 10" fill="none" stroke="currentColor" strokeWidth="4" />
          </svg>
        )}
      </div>

      {results.length > 0 && (
        <select
          name={name}
          value={selectedId}
          onChange={onChange}
          className="form-select w-full border rounded px-3 py-2"
        >
          {!selectedId && <option value="">Select a project</option>}
          {results.map((p) => (
            <option key={p.id} value={p.id}>
              {p.label}
            </option>
          ))}
        </select>
      )}
    </div>
  );
}

/* -------------------- Form -------------------- */
export default function DynamicEditForm({
  app,
  schema,
  initialValues,
  onSubmit,
  dynamicOptions = {},
  editMode = false,
  reportId,
  queryImagesMap = {},
}: {
  app: string;
  schema: any[];
  initialValues?: any;
  onSubmit: (data: any) => Promise<void>;
  dynamicOptions?: Record<string, any[]>;
  editMode?: boolean;
  reportId?: string;
  queryImagesMap?: Record<string, string>;
}) {
  const [form, setForm] = useState(initialValues || {});
  const [dynamicData, setDynamicData] = useState<Record<string, any[]>>(dynamicOptions);
  const [submitting, setSubmitting] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  /* Query image previews */
  useEffect(() => {
    if (form.queryId && queryImagesMap?.[String(form.queryId)]) {
      setSelectedImage(queryImagesMap[String(form.queryId)]);
    } else {
      setSelectedImage(null);
    }
  }, [form.queryId, queryImagesMap]);

  /* Merge dynamic options from parent (projects, queries, etc.) */
  useEffect(() => {
    setDynamicData(prev => ({ ...prev, ...dynamicOptions }));
  }, [dynamicOptions]);

  /* Init form + normalize arrays; auto-preselect deviceId (original behavior) */
  useEffect(() => {
    const initialForm: Record<string, any> = { ...(initialValues || {}) };

    schema.forEach(field => {
      // normalize multi-value fields
      if (field.type === 'checkbox-group' || field.type === 'select-multiple') {
        let arr = toStringArray(initialForm[field.name]);
        // Original behavior: if deviceId missing, preselect ALL available options
        if (field.name === 'deviceId' && arr.length === 0 && Array.isArray(field.options)) {
          arr = field.options.map((opt: any) => String(opt.value));
        }
        initialForm[field.name] = arr;
      }
    });

    setForm(initialForm);
  }, [schema, initialValues]);

  /* --------------- THG: Channel deliverables + Brands --------------- */
  useEffect(() => {
    if (app === 'thg-bookings') {
      const fetchChannelDeliverables = async () => {
        try {
          const res = await fetch(`/api/reports/${app}/get-channel-deliverables`);
          const json = await res.json();
          setDynamicData(prev => ({ ...prev, channelDeliverables: json.options || [] }));
        } catch (err) {
          console.error('Failed to load channel/deliverables:', err);
        }
      };
      fetchChannelDeliverables();
    }
  }, [app, form.website]);

  useEffect(() => {
    if (app !== 'thg-bookings') return;
    const fetchThgBrands = async () => {
      if (!form.website) return; // only run if website chosen
      try {
        const res = await fetch(
          `/api/reports/thg-bookings/get-brands?website=${encodeURIComponent(form.website)}`
        );
        const json = await res.json();
        setDynamicData(prev => ({ ...prev, brands: json.options || [] }));
      } catch (err) {
        console.error('Failed to load brands:', err);
      }
    };
    fetchThgBrands();
  }, [app, form.website]);

  /* --------------- Mappings -> Pages -> Goals --------------- */
  useEffect(() => {
    const fetchMappings = async () => {
      if (!form.projectId) return;
      try {
        const res = await fetch(`/api/cs-project/get-mappings?projectId=${form.projectId}`);
        const json = await res.json();
        const formatted = (json.data || []).map((item: any) => ({
          id: item.id,
          name: item.value || item.name,
        }));
        setDynamicData(prev => ({ ...prev, mappingId: formatted }));
      } catch (e) {
        console.error('[fetchMappings] Failed:', e);
      }
    };
    fetchMappings();
  }, [form.projectId]);

  useEffect(() => {
    const fetchPages = async () => {
      if (!form.projectId || !form.mappingId) return;
      try {
        const res = await fetch(
          `/api/cs-project/get-pages?projectId=${form.projectId}&mappingId=${form.mappingId}`
        );
        const json = await res.json();
        setDynamicData(prev => ({
          ...prev,
          pageId: (json.data || []).map((item: any) => ({ id: item.id, name: item.text || item.name })),
        }));
      } catch (e) {
        console.error('Failed to fetch pages', e);
      }
    };
    fetchPages();
  }, [form.mappingId]);

  useEffect(() => {
    const fetchGoals = async () => {
      if (!form.projectId || !form.pageId) return;
      try {
        const res = await fetch(`/api/cs-project/get-goals?projectId=${form.projectId}`);
        const json = await res.json();
        const goalOptions = (json.data || []).flatMap((group: any) =>
          group.children?.map((item: any) => ({ id: item.id, name: item.text || item.name })) || []
        );
        setDynamicData(prev => ({ ...prev, goalId: goalOptions }));
      } catch (e) {
        console.error('Failed to fetch goals', e);
      }
    };
    fetchGoals();
  }, [form.pageId]);

  /* --------------- THG price calc --------------- */
  useEffect(() => {
    const margin = parseFloat(form.margin) || 0;
    const discount = parseFloat(form.discount) || 0;
    const price = margin - (margin * (discount / 100));
    setForm((prev: Record<string, any>) => {
      const currentPrice = parseFloat(prev.price) || 0;
      const newPrice = parseFloat(price.toFixed(2));
      if (currentPrice !== newPrice) return { ...prev, price: newPrice.toFixed(2) };
      return prev;
    });
  }, [form.margin, form.discount]);

  /* --------------- Handlers --------------- */
  const handleChange = (e: any) => {
    const { name, value } = e.target;
    setForm((prev: Record<string, any>) => ({ ...prev, [name]: value }));
  };

  const handleCheckboxGroup = (name: string, value: string) => {
    setForm((prev: Record<string, any>) => {
      const currentArr = toStringArray(prev[name]);
      const s = new Set(currentArr);
      s.has(value) ? s.delete(value) : s.add(value);
      return { ...prev, [name]: Array.from(s) };
    });
  };

  /* --------------- Renderer --------------- */
  const renderField = (field: any) => {
    if (!field || !field.type || !field.name) return null;
    const value = form[field.name] ?? '';
    const options = field.dynamic ? dynamicData[field.dynamic || field.name] || [] : field.options || [];

    if (field.type === 'channel-deliverable-group') {
      const value = form[field.name] || [{ channel: '', deliverable: '' }];
      const channelOptions = dynamicData.channelDeliverables || [];

      const updatePair = (index: number, key: 'channel' | 'deliverable', newValue: string) => {
        setForm((prev: Record<string, any>) => {
          const updated = [...(prev[field.name] || [{ channel: '', deliverable: '' }])];
          updated[index] = { ...updated[index], [key]: newValue };
          return { ...prev, [field.name]: updated };
        });
      };

      const addPair = () => {
        setForm((prev: Record<string, any>) => ({
          ...prev,
          [field.name]: [...(prev[field.name] || []), { channel: '', deliverable: '' }],
        }));
      };

      const removePair = (index: number) => {
        setForm((prev: Record<string, any>) => {
          const arr = [...(prev[field.name] || [])];
          arr.splice(index, 1);
          return { ...prev, [field.name]: arr.length > 0 ? arr : [{ channel: '', deliverable: '' }] };
        });
      };

      return (
        <div className="space-y-4">
          {value.map((pair: any, idx: number) => {
            const selectedChannel = channelOptions.find((c: any) => c.value === pair.channel);
            const deliverableOptions = selectedChannel?.deliverables || [];
            return (
              <div key={idx} className="flex items-center gap-4">
                <select
                  className="form-select border rounded px-3 py-2"
                  value={pair.channel}
                  onChange={e => updatePair(idx, 'channel', e.target.value)}
                >
                  <option value="">Select Channel...</option>
                  {channelOptions.map((opt: any) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>

                <select
                  className="form-select border rounded px-3 py-2"
                  value={pair.deliverable}
                  onChange={e => updatePair(idx, 'deliverable', e.target.value)}
                >
                  <option value="">Select Deliverable...</option>
                  {deliverableOptions.map((opt: any) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>

                {value.length > 1 && (
                  <button type="button" className="text-red-600 hover:underline" onClick={() => removePair(idx)}>
                    Remove
                  </button>
                )}
              </div>
            );
          })}

          <button type="button" className="mt-2 px-3 py-1 bg-blue-600 text-white rounded" onClick={addPair}>
            + Add Channel/Deliverable
          </button>
        </div>
      );
    }

    if (field.type === 'hidden') {
      return <input type="hidden" name={field.name} value={form[field.name] ?? ''} />;
    }

    // inside renderField(...)
    if (field.type === 'text' || field.type === 'date') {
      const isDateField =
        field.name === 'startDate' || field.name === 'endDate' ||
        field.name === 'startTime' || field.name === 'endTime';

      // reliable local "today" (avoid UTC off-by-one)
      const today = todayLocalYMD();

      // apply max only for non-THG reports (your original rule)
      const maxDate = isDateField && app !== 'thg-bookings' ? today : undefined;

      // normalize/clamp the displayed value for <input type="date">
      const normalizedYMD = field.type === 'date' ? toYMD(value) : value;
      const displayValue =
        field.type === 'date' && maxDate && normalizedYMD && normalizedYMD > maxDate
          ? maxDate
          : normalizedYMD || '';

      const isUrlSlug = field.name === 'urlSlug';

      return (
        <input
          type={field.type}
          name={field.name}
          value={displayValue}
          onChange={handleChange}
          max={maxDate}
          className={`form-input border rounded px-3 py-2 ${field.type === 'date' ? 'w-1/3' : 'w-full'
            } ${isUrlSlug && editMode ? 'bg-light-gray' : ''}`}
          disabled={isUrlSlug && editMode}
        />
      );
    }


    if (field.type === 'textarea') {
      return (
        <textarea
          name={field.name}
          value={value}
          onChange={handleChange}
          className="form-textarea w-full border rounded px-3 py-2"
        />
      );
    }

    if (field.type === 'select') {
      if (!Array.isArray(options)) return null;
      const selectedImage = field.name === 'queryId' ? queryImagesMap?.[String(form[field.name])] : null;
      return (
        <>
          <select name={field.name} value={value} onChange={handleChange} className="form-select w-full border rounded px-3 py-2">
            <option value="">Select...</option>
            {options.map((opt: any) =>
              typeof opt === 'string' ? (
                <option key={opt} value={opt}>{opt}</option>
              ) : (
                <option key={opt.id || opt.value} value={opt.id != null ? opt.id : opt.value}>
                  {opt.name || opt.label}{field.name === 'projectId' && opt.id ? ` [ID: ${opt.id}]` : ''}
                </option>
              )
            )}
          </select>

          {field.name === 'queryId' && selectedImage && (
            <div className="mt-8 mb-4">
              <p className="mb-3 mt-3">Preview:</p>
              <img src={selectedImage} alt="Query Preview" className="max-w-full border rounded shadow" />
            </div>
          )}
        </>
      );
    }

    if (field.type === 'select-multiple') {
      if (!Array.isArray(options)) return null;
      const selected = toStringArray(form[field.name]);
      return (
        <div className="border border-gray-300 rounded px-3 py-2 bg-white shadow-sm">
          <div className="mb-2 font-medium text-sm">Select one or more:</div>
          <div className="max-h-48 overflow-y-auto space-y-1">
            {options.map((opt: any) => {
              const val = String(opt.id || opt.value);
              const label = opt.name || opt.label || val;
              const checked = selected.includes(val);
              return (
                <label key={val} className="flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    value={val}
                    checked={checked}
                    onChange={() => {
                      const s = new Set(selected);
                      checked ? s.delete(val) : s.add(val);
                      setForm((prev: Record<string, any>) => ({ ...prev, [field.name]: Array.from(s) }));
                    }}
                  />
                  <span>{label}</span>
                </label>
              );
            })}
          </div>
        </div>
      );
    }

    if (field.type === 'async-select') {
      return (
        <AsyncProjectSelect
          name={field.name}
          value={form[field.name]}
          onChange={handleChange}
          editMode={!!editMode}
          initialProjectName={initialValues?.projectName ?? null}
          projectsHint={(dynamicData as any)?.projects ?? []}
        />
      );
    }

    if (field.type === 'file') {
      return (
        <input
          type="file"
          name={field.name}
          accept={field.accept}
          required={field.required}
          onChange={(e) => {
            const file = e.target.files?.[0] || null;
            setForm((prev: Record<string, any>) => ({ ...prev, [field.name]: file }));
          }}
          className="form-input w-full border rounded px-3 py-2 cursor-pointer"
        />
      );
    }

    if (field.type === 'checkbox-group') {
      if (!Array.isArray(field.options)) return null;
      const selected = toStringArray(form[field.name]);
      return (
        <div className="flex gap-4 flex-wrap">
          {field.options.map((opt: any) => {
            const val = String(opt.value);
            return (
              <label key={val} className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={selected.includes(val)}
                  onChange={() => handleCheckboxGroup(field.name, val)}
                />
                {opt.label}
              </label>
            );
          })}
        </div>
      );
    }

    if (field.type === 'radio-group') {
      if (!Array.isArray(field.options)) return null;
      return (
        <div className="flex gap-6">
          {field.options.map((opt: any) => (
            <label key={opt.value} className="flex items-center gap-2">
              <input
                type="radio"
                name={field.name}
                value={opt.value}
                checked={form[field.name] === opt.value}
                onChange={handleChange}
              />
              {opt.label}
            </label>
          ))}
        </div>
      );
    }

    if (field.type === 'checkbox') {
      return (
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            name={field.name}
            checked={!!form[field.name]}
            onChange={(e) => setForm((prev: Record<string, any>) => ({ ...prev, [field.name]: e.target.checked }))}
            className="form-checkbox h-4 w-4"
          />
        </label>
      );
    }

    if (field.type === 'switch') {
      return (
        <label className="flex items-center gap-3 cursor-pointer">
          <div className="relative">
            <input
              type="checkbox"
              name={field.name}
              checked={!!form[field.name]}
              onChange={(e) => setForm((prev: Record<string, any>) => ({ ...prev, [field.name]: e.target.checked }))}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-gray-300 peer-checked:bg-blue-600 rounded-full peer-focus:ring-2 peer-focus:ring-blue-500 transition-all duration-200" />
            <div className="absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-all duration-200 peer-checked:translate-x-full" />
          </div>
        </label>
      );
    }

    if (field.type === 'number' && field.name === 'price') {
      return <input type="number" name={field.name} value={form[field.name] ?? ''} disabled className="form-input w-full border rounded px-3 py-2 bg-gray-100" />;
    }

    if (field.type === 'number') {
      return (
        <input
          type="number"
          name={field.name}
          value={form[field.name] ?? ''}
          onChange={handleChange}
          min={field.min}
          max={field.max}
          className="form-input w-full border rounded px-3 py-2"
        />
      );
    }

    return null;
  };

  if (!Array.isArray(schema)) {
    console.error('[DynamicEditForm] Schema is not an array:', schema);
    return <div className="text-red-500">Invalid schema</div>;
  }

  /* -------------------- Render -------------------- */
  return (
    <div className="relative">
      {submitting && <div className="absolute inset-0 bg-white opacity-60 z-10 cursor-wait" />}
      <form
        onSubmit={async e => {
          e.preventDefault();
          if (submitting) return;

          const submitter = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement;
          const clickedMethod = submitter?.value;
          setSubmitting(true);

          const errors: Record<string, string> = {};

          // Type-aware required validation, including checkbox-group
          schema.forEach(field => {
            if (!field.required) return;
            const raw = form[field.name];

            if (field.type === 'checkbox-group' || field.type === 'select-multiple') {
              const arr = toStringArray(raw);
              if (arr.length === 0) errors[field.name] = `${field.label || field.name} is required`;
              return;
            }

            if (field.type === 'file') {
              if (!raw) errors[field.name] = `${field.label || field.name} is required`;
              return;
            }

            if (typeof raw === 'string') {
              if (raw.trim() === '') errors[field.name] = `${field.label || field.name} is required`;
              return;
            }

            if (raw == null || raw === '') {
              errors[field.name] = `${field.label || field.name} is required`;
            }
          });

          if (Object.keys(errors).length > 0) {
            setFormErrors(errors);
            setSubmitting(false);
            return;
          }

          setFormErrors({});

          // Normalize payload
          const normalizedForm = schema.reduce((acc, field) => {
            if (!(field.name in form)) {
              if (field.type === 'checkbox') acc[field.name] = 0;
              else if (field.type === 'select-multiple' || field.type === 'checkbox-group') acc[field.name] = [];
              else acc[field.name] = '';
            } else {
              if (field.type === 'checkbox') acc[field.name] = form[field.name] ? 1 : 0;
              else if (field.type === 'select-multiple' || field.type === 'checkbox-group') acc[field.name] = toStringArray(form[field.name]);
              else acc[field.name] = form[field.name];
            }
            return acc;
          }, {} as Record<string, any>);

          // reportId for edit
          if (editMode && reportId) normalizedForm.reportId = reportId;
          normalizedForm.method = clickedMethod;

          // Date validation (supports startDate/endDate OR startTime/endTime)
          const startKey = 'startDate' in normalizedForm ? 'startDate' : 'startTime';
          const endKey = 'endDate' in normalizedForm ? 'endDate' : 'endTime';
          if (normalizedForm[startKey] && normalizedForm[endKey]) {
            const start = new Date(normalizedForm[startKey]);
            const end = new Date(normalizedForm[endKey]);
            if (start > end) {
              alert('Start Date must be earlier than or equal to End Date');
              setSubmitting(false);
              return;
            }
          }

          try {
            await onSubmit(normalizedForm);
          } finally {
            setSubmitting(false);
          }
        }}
        className="space-y-7"
      >
        {schema.map(field => {
          if (field.conditional) {
            const { field: conditionField, value: expectedValue } = field.conditional;
            const actualValue = form[conditionField];
            const shouldShow =
              typeof expectedValue === 'function' ? expectedValue(actualValue) : actualValue === expectedValue;
            if (!shouldShow) return null;
          }

          if (field.type === 'hidden') {
            return <input key={field.name} type="hidden" name={field.name} value={form[field.name] || ''} readOnly />;
          }

          return (
            <div key={field.name}>
              <label className="block font-medium mb-1">{field.label}</label>
              <>
                {renderField(field)}
                {formErrors[field.name] && <div className="text-red-600 text-sm mt-1">{formErrors[field.name]}</div>}
              </>
            </div>
          );
        })}

        <div className="text-right pt-4 flex gap-3 justify-end">
          <button
            type="submit"
            disabled={submitting}
            className={`inline-block px-4 py-2 rounded text-white ${submitting ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 cursor-pointer'
              }`}
            name="method"
            value="save"
          >
            {submitting ? 'Submitting...' : 'Save'}
          </button>

          {app === 'thg-bookings' && (
            <button
              type="submit"
              disabled={submitting}
              className={`inline-block px-4 py-2 rounded text-white ${submitting ? 'bg-gray-400 cursor-not-allowed' : 'bg-green-600 hover:bg-green-700 cursor-pointer'
                }`}
              name="method"
              value="approve"
            >
              {submitting ? 'Submitting...' : 'Save & Approve'}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}