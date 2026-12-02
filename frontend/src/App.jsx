import { useEffect, useMemo, useState } from "react";
import {
  BriefcaseBusiness,
  Check,
  ChevronRight,
  CircleUserRound,
  Clock3,
  FileText,
  LayoutDashboard,
  Linkedin,
  LoaderCircle,
  Plus,
  Search,
  Settings,
  Sparkles,
  Target,
  TriangleAlert,
  UserRound,
} from "lucide-react";
import { api } from "./api";

const emptyCandidate = {
  full_name: "",
  email: "",
  phone: "",
  location: "",
  target_roles: "",
  portfolio_url: "",
  linkedin_url: "",
  github_url: "",
};

const emptyResume = {
  name: "",
  extracted_text: "",
  is_active: true,
};

function App() {
  const [candidates, setCandidates] = useState([]);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [resumes, setResumes] = useState([]);
  const [health, setHealth] = useState("checking");
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [candidateModal, setCandidateModal] = useState(false);
  const [resumeModal, setResumeModal] = useState(false);
  const [editingProfile, setEditingProfile] = useState(false);
  const [candidateForm, setCandidateForm] = useState(emptyCandidate);
  const [resumeForm, setResumeForm] = useState(emptyResume);

  const activeResume = useMemo(
    () => resumes.find((resume) => resume.is_active),
    [resumes],
  );

  async function loadCandidates() {
    setLoading(true);
    try {
      const [items, status] = await Promise.all([api.candidates.list(), api.health()]);
      setCandidates(items);
      setHealth(status.status);
      if (!selectedCandidate && items.length) setSelectedCandidate(items[0]);
    } catch (error) {
      setHealth("offline");
      showToast(error.message, "error");
    } finally {
      setLoading(false);
    }
  }

  async function loadResumes(candidate) {
    if (!candidate) {
      setResumes([]);
      return;
    }
    try {
      setResumes(await api.resumes.list(candidate.id));
    } catch (error) {
      showToast(error.message, "error");
    }
  }

  useEffect(() => {
    loadCandidates();
  }, []);

  useEffect(() => {
    loadResumes(selectedCandidate);
  }, [selectedCandidate]);

  function showToast(message, type = "success") {
    setToast({ message, type });
    window.clearTimeout(showToast.timer);
    showToast.timer = window.setTimeout(() => setToast(null), 3500);
  }

  async function saveCandidate(event) {
    event.preventDefault();
    try {
      const payload = Object.fromEntries(
        Object.entries(candidateForm).map(([key, value]) => [key, value.trim() || null]),
      );
      const saved = editingProfile
        ? await api.candidates.update(selectedCandidate.id, payload)
        : await api.candidates.create(payload);
      const items = await api.candidates.list();
      setCandidates(items);
      setSelectedCandidate(saved);
      setCandidateModal(false);
      setEditingProfile(false);
      setCandidateForm(emptyCandidate);
      showToast(editingProfile ? "Profile updated" : "Candidate profile created");
    } catch (error) {
      showToast(error.message, "error");
    }
  }

  async function saveResume(event) {
    event.preventDefault();
    try {
      await api.resumes.create(selectedCandidate.id, resumeForm);
      setResumes(await api.resumes.list(selectedCandidate.id));
      setResumeModal(false);
      setResumeForm(emptyResume);
      showToast("Resume added");
    } catch (error) {
      showToast(error.message, "error");
    }
  }

  async function activateResume(resume) {
    try {
      await api.resumes.activate(selectedCandidate.id, resume.id);
      setResumes(await api.resumes.list(selectedCandidate.id));
      showToast(`${resume.name} is now active`);
    } catch (error) {
      showToast(error.message, "error");
    }
  }

  function openProfileEditor() {
    if (!selectedCandidate) return;
    setCandidateForm({
      full_name: selectedCandidate.full_name ?? "",
      email: selectedCandidate.email ?? "",
      phone: selectedCandidate.phone ?? "",
      location: selectedCandidate.location ?? "",
      target_roles: selectedCandidate.target_roles ?? "",
      portfolio_url: selectedCandidate.portfolio_url ?? "",
      linkedin_url: selectedCandidate.linkedin_url ?? "",
      github_url: selectedCandidate.github_url ?? "",
    });
    setEditingProfile(true);
    setCandidateModal(true);
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark"><Sparkles size={19} /></div>
          <span>Internship<span>Pilot</span></span>
        </div>

        <nav>
          <button className="nav-item active"><LayoutDashboard size={19} /> Overview</button>
          <button className="nav-item"><BriefcaseBusiness size={19} /> Opportunities</button>
          <button className="nav-item"><Target size={19} /> Applications</button>
          <button className="nav-item"><FileText size={19} /> Resumes</button>
        </nav>

        <div className="sidebar-bottom">
          <button className="nav-item"><Settings size={19} /> Settings</button>
          <div className="engine-status">
            <span className={health === "ok" ? "status-dot online" : "status-dot"} />
            <div>
              <strong>AI Engine</strong>
              <small>{health === "ok" ? "System operational" : "Connecting..."}</small>
            </div>
          </div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <p className="eyebrow">Command center</p>
            <h1>Good morning{selectedCandidate ? `, ${selectedCandidate.full_name.split(" ")[0]}` : ""}</h1>
          </div>
          <div className="topbar-actions">
            <button className="icon-button" aria-label="Search"><Search size={18} /></button>
            {candidates.length > 1 && (
              <select
                className="candidate-switcher"
                value={selectedCandidate?.id ?? ""}
                onChange={(event) =>
                  setSelectedCandidate(
                    candidates.find((candidate) => candidate.id === Number(event.target.value)) ?? null,
                  )
                }
              >
                {candidates.map((candidate) => (
                  <option value={candidate.id} key={candidate.id}>{candidate.full_name}</option>
                ))}
              </select>
            )}
            <button className="primary-button" onClick={() => {
              setEditingProfile(false);
              setCandidateForm(emptyCandidate);
              setCandidateModal(true);
            }}>
              <Plus size={17} /> Add candidate
            </button>
            <div className="avatar"><CircleUserRound size={22} /></div>
          </div>
        </header>

        {loading ? (
          <div className="loading-state"><LoaderCircle className="spin" /> Loading workspace</div>
        ) : (
          <div className="dashboard-grid">
            <section className="main-column">
              <div className="metrics">
                <article>
                  <div className="metric-icon purple"><BriefcaseBusiness size={18} /></div>
                  <div><span>Opportunities</span><strong>0</strong><small>Awaiting discovery</small></div>
                </article>
                <article>
                  <div className="metric-icon blue"><Target size={18} /></div>
                  <div><span>Matches</span><strong>0</strong><small>Ready to review</small></div>
                </article>
                <article>
                  <div className="metric-icon green"><Check size={18} /></div>
                  <div><span>Applications</span><strong>0</strong><small>Human approval required</small></div>
                </article>
              </div>

              <article className="panel pipeline-panel">
                <div className="panel-heading">
                  <div>
                    <p className="eyebrow">Application pipeline</p>
                    <h2>Today&apos;s activity</h2>
                  </div>
                  <button className="ghost-button">View report <ChevronRight size={15} /></button>
                </div>
                <div className="empty-state">
                  <div className="empty-icon"><Clock3 size={24} /></div>
                  <h3>Your pipeline is ready</h3>
                  <p>Job discovery and automated matching will appear here once configured.</p>
                </div>
              </article>

              <article className="panel">
                <div className="panel-heading">
                  <div>
                    <p className="eyebrow">Resume library</p>
                    <h2>Candidate resumes</h2>
                  </div>
                  {selectedCandidate && (
                    <button className="ghost-button" onClick={() => setResumeModal(true)}>
                      <Plus size={15} /> Add resume
                    </button>
                  )}
                </div>
                {resumes.length ? (
                  <div className="resume-list">
                    {resumes.map((resume) => (
                      <div className="resume-row" key={resume.id}>
                        <div className="resume-icon"><FileText size={18} /></div>
                        <div className="resume-info">
                          <strong>{resume.name}</strong>
                          <small>{resume.original_filename ?? "Text resume"}</small>
                        </div>
                        {resume.is_active ? (
                          <span className="active-pill"><Check size={13} /> Active</span>
                        ) : (
                          <button className="text-button" onClick={() => activateResume(resume)}>Activate</button>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="compact-empty">
                    {selectedCandidate ? "No resumes added yet." : "Add a candidate to begin."}
                  </div>
                )}
              </article>
            </section>

            <aside className="right-column">
              <article className="panel profile-card">
                <div className="panel-heading">
                  <p className="eyebrow">Candidate profile</p>
                  {selectedCandidate && (
                    <button className="text-button" onClick={openProfileEditor}>Edit</button>
                  )}
                </div>
                {selectedCandidate ? (
                  <>
                    <div className="profile-person">
                      <div className="profile-avatar"><UserRound size={25} /></div>
                      <div>
                        <h3>{selectedCandidate.full_name}</h3>
                        <p>{selectedCandidate.location || "Location not set"}</p>
                      </div>
                    </div>
                    <div className="profile-details">
                      <div><span>Email</span><strong>{selectedCandidate.email}</strong></div>
                      <div><span>Target roles</span><strong>{selectedCandidate.target_roles || "Not specified"}</strong></div>
                    </div>
                    <div className="profile-links">
                      {selectedCandidate.linkedin_url && <a href={selectedCandidate.linkedin_url} target="_blank"><Linkedin size={16} /> LinkedIn</a>}
                      {selectedCandidate.portfolio_url && <a href={selectedCandidate.portfolio_url} target="_blank">Portfolio</a>}
                      {selectedCandidate.github_url && <a href={selectedCandidate.github_url} target="_blank">GitHub</a>}
                    </div>
                  </>
                ) : (
                  <div className="profile-empty">
                    <TriangleAlert size={20} />
                    <p>Create a candidate profile to enable matching.</p>
                    <button className="primary-button" onClick={() => setCandidateModal(true)}>Create profile</button>
                  </div>
                )}
              </article>

              {selectedCandidate && (
                <article className="panel active-resume-card">
                  <p className="eyebrow">Active resume</p>
                  {activeResume ? (
                    <>
                      <div className="active-resume"><FileText size={21} /><strong>{activeResume.name}</strong></div>
                      <small>{activeResume.extracted_text ? "Resume content available" : "Metadata only"}</small>
                    </>
                  ) : (
                    <p className="muted">No active resume selected</p>
                  )}
                </article>
              )}
            </aside>
          </div>
        )}
      </main>

      {candidateModal && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setCandidateModal(false);
        }}>
          <form className="modal" onSubmit={saveCandidate}>
            <div className="modal-heading">
              <div><p className="eyebrow">{editingProfile ? "Candidate settings" : "New candidate"}</p><h2>{editingProfile ? "Edit profile" : "Create candidate profile"}</h2></div>
              <button type="button" className="close-button" onClick={() => setCandidateModal(false)}>×</button>
            </div>
            <div className="form-grid">
              <label>Full name<input required value={candidateForm.full_name} onChange={(e) => setCandidateForm({ ...candidateForm, full_name: e.target.value })} /></label>
              <label>Email<input required type="email" value={candidateForm.email} onChange={(e) => setCandidateForm({ ...candidateForm, email: e.target.value })} /></label>
              <label>Phone<input value={candidateForm.phone} onChange={(e) => setCandidateForm({ ...candidateForm, phone: e.target.value })} /></label>
              <label>Location<input value={candidateForm.location} onChange={(e) => setCandidateForm({ ...candidateForm, location: e.target.value })} /></label>
              <label className="wide">Target roles<input value={candidateForm.target_roles} onChange={(e) => setCandidateForm({ ...candidateForm, target_roles: e.target.value })} /></label>
              <label>Portfolio URL<input type="url" value={candidateForm.portfolio_url} onChange={(e) => setCandidateForm({ ...candidateForm, portfolio_url: e.target.value })} /></label>
              <label>LinkedIn URL<input type="url" value={candidateForm.linkedin_url} onChange={(e) => setCandidateForm({ ...candidateForm, linkedin_url: e.target.value })} /></label>
              <label className="wide">GitHub URL<input type="url" value={candidateForm.github_url} onChange={(e) => setCandidateForm({ ...candidateForm, github_url: e.target.value })} /></label>
            </div>
            <div className="modal-actions"><button type="button" className="ghost-button" onClick={() => setCandidateModal(false)}>Cancel</button><button className="primary-button">{editingProfile ? "Save changes" : "Create profile"}</button></div>
          </form>
        </div>
      )}

      {resumeModal && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setResumeModal(false);
        }}>
          <form className="modal small-modal" onSubmit={saveResume}>
            <div className="modal-heading">
              <div><p className="eyebrow">Resume library</p><h2>Add resume</h2></div>
              <button type="button" className="close-button" onClick={() => setResumeModal(false)}>×</button>
            </div>
            <div className="form-grid single">
              <label>Resume name<input required value={resumeForm.name} onChange={(e) => setResumeForm({ ...resumeForm, name: e.target.value })} /></label>
              <label>Extracted resume text<textarea rows="8" value={resumeForm.extracted_text} onChange={(e) => setResumeForm({ ...resumeForm, extracted_text: e.target.value })} /></label>
              <label className="checkbox-label"><input type="checkbox" checked={resumeForm.is_active} onChange={(e) => setResumeForm({ ...resumeForm, is_active: e.target.checked })} /> Set as active resume</label>
            </div>
            <div className="modal-actions"><button type="button" className="ghost-button" onClick={() => setResumeModal(false)}>Cancel</button><button className="primary-button">Add resume</button></div>
          </form>
        </div>
      )}

      {toast && <div className={`toast ${toast.type}`}><span>{toast.type === "error" ? <TriangleAlert size={17} /> : <Check size={17} />}</span>{toast.message}</div>}
    </div>
  );
}

export default App;
