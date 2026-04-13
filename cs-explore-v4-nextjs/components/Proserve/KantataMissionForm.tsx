//cs-explore-v4-nextjs/components/Proserve/KantataMissionForm.tsx
'use client';

import { useEffect, useState } from 'react';
import Select, { SingleValue, GroupBase } from 'react-select';
import AsyncSelect from 'react-select/async';
import makeAnimated from 'react-select/animated';
import moment from 'moment';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

const animatedComponents = makeAnimated();

type MissionOption = {
  label: string;
  value: string;
};

type Props = {
  meta?: any;
  session?: any;
};

export default function KantataMissionForm({ meta, session }: Props) {
  const [selectedProject, setSelectedProject] = useState<{ id: string; label: string; value: string } | null>(null);
  const [accountName, setAccountName] = useState('');
  const [contractNumber, setContractNumber] = useState('');
  const [missions, setMissions] = useState([]);
  const [missionOptions, setMissionOptions] = useState<Record<string, MissionOption[]>>({});
  const [selectedMission, setSelectedMission] = useState<MissionOption | null>(null);
  const [completionDate, setCompletionDate] = useState<Date | null>(null);
  const [devices, setDevices] = useState('');
  const [pages, setPages] = useState('');
  const [additionalDetails, setAdditionalDetails] = useState('');
  const [requestMeeting, setRequestMeeting] = useState(false);
  const [showFormFields, setShowFormFields] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const requestor = session?.user?.email || null;

  const loadProjectOptions = async (inputValue: string) => {
    const res = await fetch(`/api/proserve/get-projects?term=${encodeURIComponent(inputValue)}`);
    const data = await res.json();
    console.log('data:', data);
    return data.results.map((proj: any) => ({ label: proj.text, value: proj.id, id: proj.id }));
  };

  useEffect(() => {
    if (selectedProject) {
      setLoading(true);
      fetch(`/api/proserve/get-projects?id=${selectedProject.id}`)
        .then(res => res.json())
        .then(data => {
          const workspaceId = data.results[0].id;
          const contractField = Object.values(data.custom_field_values).find(
            (f: any) => f.custom_field_name === 'Contract Number'
          ) as { display_value: string } | undefined;
          if (contractField) {
            setContractNumber(contractField.display_value);
          }
          setAccountName(data.workspaces[workspaceId].title);
          setShowFormFields(true);
          setLoading(false);
        })
        .catch(() => {
          alert('Reporting API unreachable. Please contact an administrator');
          setLoading(false);
        });

      fetch('/api/proserve/get-missions')
        .then(res => res.json())
        .then(data => {
          if (Array.isArray(data.missions)) {
            const grouped = data.missions.reduce((acc: Record<string, MissionOption[]>, m: any) => {
              if (!acc[m.product]) acc[m.product] = [];
              acc[m.product].push({ value: m.mission, label: m.mission });
              return acc;
            }, {});
            setMissionOptions(grouped);
          } else {
            console.error('Unexpected missions response:', data);
          }
        });
    }
  }, [selectedProject]);

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    setSubmitting(true);
    const payload = {
      projectId: selectedProject?.id,
      accountName,
      product: Object.keys(missionOptions).find(product =>
        missionOptions[product].some(m => m.value === selectedMission?.value)
      ),
      mission: selectedMission?.value,
      completionDate: moment(completionDate).format('MM/DD/YYYY'),
      devices,
      pages,
      additionalDetails,
      requestMeeting,
      requestor
    };

    const response = await fetch('/api/proserve/save-mission', {
      method: 'POST',
      body: JSON.stringify(payload)
    });

    const result = await response.json();
    setSubmitting(false);
    if (result.success === 'true') {
      setSubmitted(true);
    } else {
      alert('There was an error in saving this Mission Request.');
    }
  };

  if (submitted) {
    return (
      <div className="p-8 text-center">
        <p className="text-lg font-semibold">Mission Request Submitted</p>
        <p className="text-gray-500">
          Thank you for submitting! A member of the Professional Services team will be in touch with next steps.
        </p>
        <a href="/proserve/mission-request-form" className="btn btn-primary mt-4 inline-block bg-blue-600 text-white py-2 px-4 rounded">
          Create Another
        </a>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-4xl mx-auto p-8 relative">
      <p className="text-gray-500 mb-4">
        Search for a customer name or contract number below. If you can't find it, reach out in
        <a href="https://contentsquare.slack.com/archives/C041DLSJGP2" className="text-blue-600 ml-1" target="_blank">#talkto-proserve</a>.
      </p>

      <label className="block font-medium mb-1">Account Name</label>
      <AsyncSelect<{ id: string; label: string; value: string }, false>
        cacheOptions
        defaultOptions
        loadOptions={loadProjectOptions}
        onChange={(option: { id: string; label: string; value: string } | null) => setSelectedProject(option)}
        components={animatedComponents}
        className="mb-4"
        isDisabled={submitting}

        // 🔑 put the menu in a portal on <body>
        menuPortalTarget={typeof window !== 'undefined' ? document.body : null}
        // 🔑 use fixed positioning so it's not affected by parent transforms/overflow
        menuPosition="fixed"
        // nice-to-have: keep the menu inside viewport
        menuPlacement="auto"
        // taller menu in case there are many results
        maxMenuHeight={360}

        // 🔑 give the portal and menu very high z-index
        styles={{
          menuPortal: (base) => ({ ...base, zIndex: 999999 }),
          menu: (base) => ({ ...base, zIndex: 999999 }),
        }}
      />

      {showFormFields && (
        <fieldset disabled={submitting} className="relative">
          {submitting && (
            <div className="absolute inset-0 bg-white bg-opacity-20 flex items-center justify-center z-10 pointer-events-none">
              <span className="text-gray-700 font-semibold text-lg">Submitting...</span>
            </div>
          )}

          <label className="block font-medium mb-1">Product / Mission</label>
          <Select<MissionOption, false, GroupBase<MissionOption>>
            options={Object.keys(missionOptions).map(key => ({
              label: key,
              options: missionOptions[key]
            }))}
            onChange={(option: SingleValue<MissionOption>) => setSelectedMission(option)}
            value={selectedMission}
            className="mb-4"
            isDisabled={submitting}
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div>
              <label className="block font-medium mb-1">Requested Completion Date</label>
              <DatePicker
                selected={completionDate}
                onChange={(date: Date | null) => setCompletionDate(date)}
                className="w-full border border-gray-300 p-2 rounded"
                placeholderText="MM/DD/YYYY"
                minDate={new Date()}
              />
            </div>
            <div>
              <label className="block font-medium mb-1"># of Devices</label>
              <input type="text" className="form-control w-full border p-2" value={devices} onChange={e => setDevices(e.target.value)} required />
            </div>
            <div>
              <label className="block font-medium mb-1"># of Pages</label>
              <input type="text" className="form-control w-full border p-2" value={pages} onChange={e => setPages(e.target.value)} required />
            </div>
          </div>

          <label className="block font-medium mb-1">Additional Details</label>
          <textarea className="form-control w-full border p-2 mb-4" rows={3} value={additionalDetails} onChange={e => setAdditionalDetails(e.target.value)}></textarea>

          <div className="mb-4">
            <label className="inline-flex items-center">
              <input type="checkbox" checked={requestMeeting} onChange={e => setRequestMeeting(e.target.checked)} className="mr-2" />
              Request a meeting
            </label>
          </div>
          <div className="text-right">
            <button type="submit" className="bg-blue-600 text-white py-2 px-4 rounded" disabled={submitting}>
              {submitting ? 'Submitting...' : 'Submit'}
            </button>
          </div>
        </fieldset>
      )}
    </form>
  );
}
