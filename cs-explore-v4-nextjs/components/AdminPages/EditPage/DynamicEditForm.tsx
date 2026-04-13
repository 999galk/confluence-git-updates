'use client';
import { useState, useEffect } from 'react';
import CodeEditor from '@uiw/react-textarea-code-editor';
import ReorderTable from './ReorderTable';

export default function DynamicEditForm({
    app,
    schema,
    initialValues,
    onSubmit,
    dynamicOptions = {},
    editMode = false,
    reportId,
}: {
    app?: string;
    schema: any[];
    initialValues?: any;
    onSubmit: (data: any) => Promise<void>;
    dynamicOptions?: Record<string, any[]>;
    editMode?: boolean;
    reportId?: string;
}) {
    const [form, setForm] = useState(initialValues || {});
    const [dynamicData, setDynamicData] = useState<Record<string, any[]>>(dynamicOptions);
    const [searchResults, setSearchResults] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        setDynamicData(prev => ({
            ...prev,
            ...dynamicOptions
        }));
    }, [dynamicOptions]);

    useEffect(() => {
        const initialForm: Record<string, any> = { ...(initialValues || {}) };

        schema.forEach(field => {
            if (
                field.name === 'deviceId' &&
                field.type === 'checkbox-group' &&
                Array.isArray(field.options) &&
                !initialForm[field.name]
            ) {
                initialForm[field.name] = field.options.map((opt: any) => opt.value);
            }
        });

        setForm(initialForm);
    }, [schema, initialValues]);

    // Fetch dependent data
    // Fetch mappings when projectId changes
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
                setDynamicData(prev => ({
                    ...prev,
                    mappingId: formatted,
                }));
            } catch (e) {
                console.error('[fetchMappings] Failed:', e);
            }
        };
        fetchMappings();
    }, [form.projectId]);


    // Fetch pages when mappingId changes
    useEffect(() => {
        const fetchPages = async () => {
            if (!form.projectId || !form.mappingId) return;
            try {
                const res = await fetch(`/api/cs-project/get-pages?projectId=${form.projectId}&mappingId=${form.mappingId}`);
                const json = await res.json();
                setDynamicData(prev => ({
                    ...prev,
                    pageId: (json.data || []).map((item: any) => ({
                        id: item.id,
                        name: item.text || item.name,
                    })),
                }));
            } catch (e) {
                console.error('Failed to fetch pages', e);
            }
        };
        fetchPages();
    }, [form.mappingId]);

    // Fetch goals when pageId changes
    useEffect(() => {
        const fetchGoals = async () => {
            if (!form.projectId || !form.pageId) return;
            try {
                const res = await fetch(`/api/cs-project/get-goals?projectId=${form.projectId}`);
                const json = await res.json();
                const goalOptions = (json.data || []).flatMap((group: any) =>
                    group.children?.map((item: any) => ({
                        id: item.id,
                        name: item.text || item.name,
                    })) || []
                );
                setDynamicData(prev => ({
                    ...prev,
                    goalId: goalOptions,
                }));
            } catch (e) {
                console.error('Failed to fetch goals', e);
            }
        };
        fetchGoals();
    }, [form.pageId]);

    // Fetch projects when region changes
    useEffect(() => {
        const fetchProjects = async () => {
            if (!form.region) return;
            try {
                const res = await fetch(`/api/cs-project/get-projects?region=${form.region}`);
                const json = await res.json();
                setDynamicData(prev => ({
                    ...prev,
                    projectId: (json.projects || []).map((p: any) => ({
                        id: p.id,
                        name: p.name,
                    })),
                }));
            } catch (e) {
                console.error('Failed to fetch projects', e);
            }
        };
        fetchProjects();
    }, [form.region]);


    const handleChange = (e: any) => {
        const { name, value } = e.target;
        setForm((prev: typeof form) => ({ ...prev, [name]: value }));
    };

    const handleCheckboxGroup = (name: string, value: string) => {
        setForm((prev: typeof form) => {
            const current = new Set(prev[name] || []);
            current.has(value) ? current.delete(value) : current.add(value);
            return { ...prev, [name]: Array.from(current) };
        });

    };

    const renderField = (field: any) => {
        if (!field || !field.type || !field.name) return null;
        const value = form[field.name] ?? '';
        const options = field.dynamic
            ? dynamicData[field.dynamic || field.name] || []
            : field.options || [];

        if (field.type === 'table' && field.name === 'missions') {
            return (
                <ReorderTable
                    mode="missions"
                    app={app as string}
                    initialItems={form[field.name] || []}
                    onChange={(updated) => console.log('[ADMIN-PAGES][DynamicEditForm] Reordered missions:', updated)}
                />
            );
        }

        if (field.type === 'html-editor') {
            return (
                <CodeEditor
                    value={
                        typeof form[field.name] === 'object'
                            ? JSON.stringify(form[field.name], null, 2)
                            : form[field.name] || ''
                    }
                    language="html"
                    placeholder="Enter HTML or JSON content..."
                    onChange={(e) => {
                        let val = e.target.value;
                        try {
                            val = JSON.parse(val);
                        } catch {
                            // keep as string if not JSON
                        }
                        setForm((prev: Record<string, any>) => ({ ...prev, [field.name]: val }));
                    }}
                    padding={15}
                    style={{
                        fontSize: 13,
                        backgroundColor: '#1e1e1e',
                        color: '#d4d4d4',
                        fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
                        borderRadius: 6,
                    }}
                />
            );
        }

        if (field.type === 'hidden') {
            return (
                <input
                    type="hidden"
                    name={field.name}
                    value={form[field.name] ?? ''}
                />
            );
        }
        if (field.type === 'text' || field.type === 'date') {
            const isDateField =
                field.name === 'startDate' || field.name === 'endDate' ||
                field.name === 'startTime' || field.name === 'endTime';
            const today = new Date().toISOString().split('T')[0];
            const isUrlSlug = field.name === 'urlSlug';
            return (
                <input
                    type={field.type}
                    name={field.name}
                    value={value}
                    onChange={handleChange}
                    max={isDateField ? today : undefined}
                    className={`form-input border rounded px-3 py-2 ${field.type === 'date' ? 'w-1/3' : 'w-full'} ${isUrlSlug && editMode ? 'bg-light-gray' : ''}`}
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
            return (
                <select
                    name={field.name}
                    value={value}
                    onChange={handleChange}
                    className="form-select w-full border rounded px-3 py-2"
                >
                    <option value="">Select...</option>
                    {options.map((opt: any) =>
                        typeof opt === 'string' ? (
                            <option key={opt} value={opt}>{opt}</option>
                        ) : (
                            <option key={opt.id || opt.value} value={opt.id != null ? opt.id : opt.value}>
                                {opt.name || opt.label}
                                {field.name === 'projectId' && opt.id ? ` [ID: ${opt.id}]` : ''}
                            </option>
                        )
                    )}
                </select>
            );
        }

        if (field.type === 'select-multiple') {
            if (!Array.isArray(options)) return null;
            const selected = form[field.name] || [];

            return (
                <div className="border border-gray-300 rounded px-3 py-2 bg-white shadow-sm">
                    <div className="mb-2 font-medium text-sm">Select one or more:</div>
                    <div className="max-h-48 overflow-y-auto space-y-1">
                        {options.map((opt: any) => {
                            const value = opt.id || opt.value;
                            const label = opt.name || opt.label || value;
                            const checked = selected.includes(value);

                            return (
                                <label key={value} className="flex items-center gap-2 text-sm cursor-pointer">
                                    <input
                                        type="checkbox"
                                        value={value}
                                        checked={checked}
                                        onChange={() => {
                                            const current = new Set(selected);
                                            checked ? current.delete(value) : current.add(value);
                                            setForm((prev: Record<string, any>) => ({ ...prev, [field.name]: Array.from(current) }));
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
            const handleSearch = async (term: string) => {
                if (!form.region || term.length < 1) {
                    setSearchResults([]);
                    return;
                }
                setLoading(true);
                try {
                    const res = await fetch(`/api/cs-project/get-projects?region=${form.region}&term=${encodeURIComponent(term)}`);
                    const json = await res.json();
                    setSearchResults(json.projects || []);
                } catch (e) {
                    console.error('Failed to search projects:', e);
                } finally {
                    setLoading(false);
                }
            };

            return (
                <div>
                    <input
                        type="text"
                        placeholder="Search project..."
                        className="form-input w-full border rounded px-3 py-2 mb-2"
                        onChange={e => handleSearch(e.target.value)}
                    />
                    {searchResults.length > 0 && (
                        <select
                            name={field.name}
                            value={form[field.name] ?? ''}
                            onChange={handleChange}
                            className="form-select w-full border rounded px-3 py-2"
                        >
                            <option value="">Select a project</option>
                            {searchResults.map((p) => (
                                <option key={p.id} value={p.id}>
                                    {p.name} [ID: {p.id}]
                                </option>
                            ))}
                        </select>
                    )}
                    {loading && <div className="text-sm text-gray-500">Loading...</div>}
                </div>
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
            return (
                <div className="flex gap-4 flex-wrap">
                    {field.options.map((opt: any) => (
                        <label key={opt.value} className="flex items-center gap-2">
                            <input
                                type="checkbox"
                                checked={(form[field.name] || []).includes(opt.value)}
                                onChange={() => handleCheckboxGroup(field.name, opt.value)}
                            />
                            {opt.label}
                        </label>
                    ))}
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
                        onChange={(e) =>
                            setForm((prev: Record<string, any>) => ({
                                ...prev,
                                [field.name]: e.target.checked,
                            }))
                        }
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
                            onChange={(e) =>
                                setForm((prev: Record<string, any>) => ({
                                    ...prev,
                                    [field.name]: e.target.checked,
                                }))
                            }
                            className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-300 peer-checked:bg-blue-600 rounded-full peer-focus:ring-2 peer-focus:ring-blue-500 transition-all duration-200" />
                        <div className="absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-all duration-200 peer-checked:translate-x-full" />
                    </div>
                </label>
            );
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

    return (
        <div className="relative">
            {submitting && (
                <div className="absolute inset-0 bg-white opacity-60 z-10 cursor-wait" />
            )}
            <form
                onSubmit={async e => {
                    e.preventDefault();
                    if (submitting) return;
                    setSubmitting(true);

                    const normalizedForm = schema.reduce((acc, field) => {
                        if (!(field.name in form)) {
                            if (field.type === 'checkbox') acc[field.name] = 0;
                            else if (field.type === 'select-multiple') acc[field.name] = [];
                            else acc[field.name] = '';
                        } else {
                            acc[field.name] =
                                field.type === 'checkbox' ? (form[field.name] ? 1 : 0)
                                    : field.type === 'table' ? JSON.stringify(form[field.name])  // 👈 fix here
                                        : form[field.name];
                        }
                        return acc;
                    }, {} as Record<string, any>);

                    // Add reportId if editing
                    if (editMode && reportId) {
                        normalizedForm.reportId = reportId;
                    }

                    // ✅ Validate dates
                    const start = new Date(normalizedForm.startDate);
                    const end = new Date(normalizedForm.endDate);
                    if (start > end) {
                        alert('Start Date must be earlier than or equal to End Date');
                        setSubmitting(false);
                        return;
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
                            typeof expectedValue === 'function'
                                ? expectedValue(actualValue)
                                : actualValue === expectedValue;

                        if (!shouldShow) return null;
                    }

                    if (field.type === 'hidden') {
                        return (
                            <input
                                key={field.name}
                                type="hidden"
                                name={field.name}
                                value={form[field.name] || ''}
                                readOnly
                            />
                        );
                    }

                    return (
                        <div key={field.name}>
                            <label className="block font-medium mb-1">{field.label}</label>
                            {renderField(field)}
                        </div>
                    );
                })}

                <div className="text-right pt-4">
                    <button
                        type="submit"
                        disabled={submitting}
                        className={`inline-block px-4 py-2 rounded text-white ${submitting ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 cursor-pointer'
                            }`}
                    >
                        {submitting ? 'Submitting...' : 'Save'}
                    </button>
                </div>
            </form>
        </div>
    );
}
