import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { updateProfile, getBranches, submitApplication, getApplication } from '../services/studentService';
import StepIndicator from '../components/StepIndicator';
import styles from './AdmissionForm.module.css';

const AdmissionForm = () => {
    const navigate = useNavigate();
    const [currentStep, setCurrentStep] = useState(1);
    const [branches, setBranches] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState(null);

    const [formData, setFormData] = useState({
        // Profile DB fields
        dob: '',
        phone: '',
        category: 'General',
        address: '',

        // Application DB fields
        twelfth_marks: '',
        entrance_score: '',
        branch_id: ''
    });

    useEffect(() => {
        const initForm = async () => {
            try {
                // Prevent applying again if already submitted
                const appRes = await getApplication();
                if (appRes.application) {
                    navigate('/student/dashboard');
                    return;
                }

                const branchRes = await getBranches();
                setBranches(branchRes.branches);
                if (branchRes.branches.length > 0) {
                    setFormData(prev => ({ ...prev, branch_id: branchRes.branches[0].id }));
                }
            } catch (err) {
                console.error('Failed to init form', err);
                setError('Failed to load form data. Please refresh.');
            } finally {
                setLoading(false);
            }
        };

        initForm();
    }, [navigate]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const nextStep = () => setCurrentStep(prev => Math.min(prev + 1, 4));
    const prevStep = () => setCurrentStep(prev => Math.max(prev - 1, 1));

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setSubmitting(true);

        try {
            // Step 1: Update Profile
            await updateProfile({
                dob: formData.dob,
                phone: formData.phone,
                category: formData.category,
                address: formData.address
            });

            // Step 2: Submit Application
            await submitApplication({
                branch_id: formData.branch_id,
                twelfth_marks: formData.twelfth_marks,
                entrance_score: formData.entrance_score
            });

            // Redirect to dashboard on success
            navigate('/student/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to submit application. Please verify all details.');
            setSubmitting(false);
        }
    };

    if (loading) return <div className="loading-spinner">Loading form...</div>;

    return (
        <div className="page-container" style={{ maxWidth: '800px' }}>
            <div className="card">
                <h2 className={styles.formTitle}>Admission Application</h2>

                <div style={{ marginBottom: '3rem' }}>
                    <StepIndicator
                        currentStep={currentStep}
                        steps={['Personal Info', 'Academics', 'Branch Selection', 'Review']}
                    />
                </div>

                {error && <div className={styles.errorBox}>{error}</div>}

                <form onSubmit={handleSubmit}>
                    {/* Step 1: Personal Info */}
                    {currentStep === 1 && (
                        <div className={styles.stepContent}>
                            <h3 className={styles.stepHeader}>Personal Information</h3>

                            <div className="form-group">
                                <label className="form-label" htmlFor="dob">Date of Birth</label>
                                <input type="date" className="form-control" name="dob" value={formData.dob} onChange={handleChange} required />
                            </div>

                            <div className="form-group">
                                <label className="form-label" htmlFor="phone">Phone Number</label>
                                <input type="tel" className="form-control" name="phone" value={formData.phone} onChange={handleChange} required pattern="[0-9]{10,15}" title="10 to 15 digits" />
                            </div>

                            <div className="form-group">
                                <label className="form-label" htmlFor="category">Category</label>
                                <select className="form-control" name="category" value={formData.category} onChange={handleChange}>
                                    <option value="General">General</option>
                                    <option value="OBC">OBC</option>
                                    <option value="SC">SC</option>
                                    <option value="ST">ST</option>
                                </select>
                            </div>

                            <div className="form-group">
                                <label className="form-label" htmlFor="address">Permanent Address</label>
                                <textarea className="form-control" name="address" rows="3" value={formData.address} onChange={handleChange} required></textarea>
                            </div>
                        </div>
                    )}

                    {/* Step 2: Academics */}
                    {currentStep === 2 && (
                        <div className={styles.stepContent}>
                            <h3 className={styles.stepHeader}>Academic Details</h3>

                            <div className="form-group">
                                <label className="form-label" htmlFor="twelfth_marks">12th Grade Percentage (%)</label>
                                <input type="number" className="form-control" name="twelfth_marks" value={formData.twelfth_marks} onChange={handleChange} required min="0" max="100" step="0.01" />
                            </div>

                            <div className="form-group">
                                <label className="form-label" htmlFor="entrance_score">Entrance Exam Score / Rank</label>
                                <input type="number" className="form-control" name="entrance_score" value={formData.entrance_score} onChange={handleChange} required min="0" max="100" step="0.01" />
                                <p className={styles.formHint}>Enter your normalized percentile score.</p>
                            </div>
                        </div>
                    )}

                    {/* Step 3: Branch Preferences */}
                    {currentStep === 3 && (
                        <div className={styles.stepContent}>
                            <h3 className={styles.stepHeader}>Branch Selection</h3>
                            <p style={{ marginBottom: '1.5rem', color: 'var(--text-light)' }}>
                                Select the branch you wish to easily apply for.
                            </p>

                            <div className={styles.branchGrid}>
                                {branches.map(branch => (
                                    <label
                                        key={branch.id}
                                        className={`${styles.branchOption} ${formData.branch_id == branch.id ? styles.selectedBranch : ''}`}
                                    >
                                        <input
                                            type="radio"
                                            name="branch_id"
                                            value={branch.id}
                                            checked={formData.branch_id == branch.id}
                                            onChange={handleChange}
                                            className={styles.hiddenRadio}
                                        />
                                        <div className={styles.branchContent}>
                                            <h4>{branch.name}</h4>
                                            <p className={styles.seatsAvailable}>
                                                {branch.available_seats} / {branch.total_seats} seats remaining
                                            </p>
                                            {branch.available_seats === 0 && (
                                                <span className={styles.waitlistBadge}>Waitlist Only</span>
                                            )}
                                        </div>
                                    </label>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Step 4: Review and Submit */}
                    {currentStep === 4 && (
                        <div className={styles.stepContent}>
                            <h3 className={styles.stepHeader}>Review Your Application</h3>

                            <div className={styles.reviewSection}>
                                <h4>Profile</h4>
                                <div className={styles.reviewGrid}>
                                    <div><span className={styles.rLabel}>DOB:</span> <span>{formData.dob}</span></div>
                                    <div><span className={styles.rLabel}>Phone:</span> <span>{formData.phone}</span></div>
                                    <div><span className={styles.rLabel}>Category:</span> <span>{formData.category}</span></div>
                                    <div style={{ gridColumn: '1/-1' }}><span className={styles.rLabel}>Address:</span> <span>{formData.address}</span></div>
                                </div>
                            </div>

                            <div className={styles.reviewSection}>
                                <h4>Academics</h4>
                                <div className={styles.reviewGrid}>
                                    <div><span className={styles.rLabel}>12th Marks:</span> <span>{formData.twelfth_marks}%</span></div>
                                    <div><span className={styles.rLabel}>Entrance Score:</span> <span>{formData.entrance_score}</span></div>
                                </div>
                            </div>

                            <div className={styles.reviewSection}>
                                <h4>Preference</h4>
                                <div className={styles.reviewGrid}>
                                    <div>
                                        <span className={styles.rLabel}>Selected Branch:</span>
                                        <span style={{ fontWeight: 600, color: 'var(--primary-navy)' }}>
                                            {branches.find(b => b.id == formData.branch_id)?.name}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className={styles.declaration}>
                                <label style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                                    <input type="checkbox" required style={{ marginTop: '0.25rem' }} />
                                    <span>I hereby declare that all the information provided is true and correct to the best of my knowledge. I understand that my application will be rejected if any details are found to be false.</span>
                                </label>
                            </div>
                        </div>
                    )}

                    <div className={styles.formActions}>
                        {currentStep > 1 && (
                            <button type="button" className="btn" onClick={prevStep} style={{ background: '#e2e8f0', color: '#475569' }}>
                                Back
                            </button>
                        )}

                        <div style={{ marginLeft: 'auto' }}>
                            {currentStep < 4 ? (
                                <button type="button" className="btn btn-primary" onClick={nextStep}>
                                    Next Step
                                </button>
                            ) : (
                                <button type="submit" className="btn btn-primary" disabled={submitting}>
                                    {submitting ? 'Submitting...' : 'Submit Final Application'}
                                </button>
                            )}
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AdmissionForm;
