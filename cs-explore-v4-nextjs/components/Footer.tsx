'use client';

import { useEffect } from 'react';

export default function Footer() {
    useEffect(() => {
        const bugLink = document.getElementById('report-bug-link');
        const modal = document.getElementById('report-modal') as HTMLElement | null;
        const closeModal = document.getElementById('close-modal');
        const form = document.getElementById('report-form') as HTMLFormElement | null;

        if (!bugLink || !modal || !closeModal || !form) return;

        bugLink.addEventListener('click', event => {
            event.preventDefault();
            modal.classList.remove('hidden');
            const locationInput = document.getElementById('bug-location') as HTMLInputElement;
            const osBrowserInput = document.getElementById('os-browser-info') as HTMLInputElement;
            locationInput.value = window.location.href;
            osBrowserInput.value = getOSAndBrowser();
        });

        closeModal.addEventListener('click', () => {
            modal.classList.add('hidden');
        });

        window.addEventListener('click', event => {
            if (event.target === modal) {
                modal.classList.add('hidden');
            }
        });

        form.addEventListener('submit', async event => {
            event.preventDefault();
            const formData = new FormData(form);
            const screenshotInput = document.getElementById('bug-screenshot') as HTMLInputElement;

            if (screenshotInput.files?.length) {
                const reader = new FileReader();
                reader.onloadend = async () => {
                    formData.set('screenshot', reader.result as string);
                    await submitBugReport(formData);
                };
                reader.readAsDataURL(screenshotInput.files[0]);
            } else {
                await submitBugReport(formData);
            }
        });

        async function submitBugReport(formData: FormData) {
            try {
                const response = await fetch('/api/bug-report-submit', {
                    method: 'POST',
                    body: formData,
                });
                if (!response.ok) throw new Error(`HTTP error: ${response.status}`);
                modal.classList.add('hidden');
            } catch (error) {
                console.error('Error submitting the form:', error);
            }
        }

        function getOSAndBrowser(): string {
            const ua = navigator.userAgent;
            const os = [/Win/.test(ua) ? 'Windows' : /Mac/.test(ua) ? 'MacOS' : /Linux/.test(ua) ? 'Linux' : /Android/.test(ua) ? 'Android' : /like Mac/.test(ua) ? 'iOS' : 'Unknown'];
            const browser = [/Chrome/.test(ua) ? 'Chrome' : /Safari/.test(ua) ? 'Safari' : /Firefox/.test(ua) ? 'Firefox' : /MSIE|Trident/.test(ua) ? 'Internet Explorer' : 'Unknown'];
            return `${os} / ${browser}`;
        }
    }, []);

    return (
        <>
            <footer className="w-full h-[80px] bg-transparent pointer-events-none z-50 absolute bottom-0 left-0">
                <div className="flex justify-end absolute bottom-8 right-8 w-full pr-8 pointer-events-auto">
                    <div className="flex items-center text-[15px] bg-black/50 border border-white rounded px-3 py-2 text-white hover:bg-black/70 cursor-pointer">
                        <div className="pr-2">
                            <csm-icon name="warning" />
                        </div>
                        <a href="#" id="report-bug-link" className="uppercase text-white no-underline">
                            Report a Bug
                        </a>
                    </div>
                </div>
            </footer>

            {/* Modal outside footer so it’s not blocked */}
            <div id="report-modal" className="fixed inset-0 bg-black/60 z-[999] hidden">
                <div className="modal-content bg-white m-auto mt-20 p-4 rounded max-w-[35%] max-h-[80%] overflow-auto">
                    <h2>Report a Bug</h2>
                    <form id="report-form" className="bug-form" method="POST" encType="multipart/form-data">
                        <div className="flex gap-4 mb-3">
                            <div className="flex-1">
                                <label htmlFor="user-email">Email:</label>
                                <input id="user-email" name="userEmail" type="email" required className="w-full border p-2 rounded" />
                            </div>
                            <div className="flex-1">
                                <label htmlFor="bug-severity">Severity:</label>
                                <select id="bug-severity" name="severity" required className="w-full border p-2 rounded">
                                    <option value="">Select Severity</option>
                                    <option value="minor">Minor</option>
                                    <option value="major">Major</option>
                                    <option value="critical">Critical</option>
                                </select>
                            </div>
                        </div>

                        <div className="mb-3">
                            <label htmlFor="bug-description">Bug Description:</label>
                            <textarea id="bug-description" name="description" rows={4} required className="w-full border p-2 rounded"></textarea>
                        </div>

                        <div className="mb-3">
                            <label htmlFor="steps-to-reproduce">Steps to Reproduce:</label>
                            <textarea id="steps-to-reproduce" name="steps" rows={3} className="w-full border p-2 rounded"></textarea>
                        </div>

                        <div className="flex gap-4 mb-3">
                            <div className="flex-1">
                                <label htmlFor="bug-location">Location:</label>
                                <input id="bug-location" name="bugLocation" readOnly className="w-full border p-2 rounded" />
                            </div>
                            <div className="flex-1">
                                <label htmlFor="os-browser-info">OS / Browser Info:</label>
                                <input id="os-browser-info" name="osBrowserInfo" type="text" readOnly className="w-full border p-2 rounded" />
                            </div>
                        </div>

                        <div className="mb-3">
                            <label htmlFor="bug-screenshot">Screenshot (optional):</label>
                            <input id="bug-screenshot" name="screenshot" type="file" accept="image/*" className="w-full border p-2 rounded" />
                        </div>

                        <div className="flex justify-end gap-2">
                            <button type="button" id="close-modal" className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded">
                                Close
                            </button>
                            <button type="submit" className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded">
                                Submit Report
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </>
    );
}
