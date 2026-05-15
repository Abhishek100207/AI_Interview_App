import { useState } from 'react';

export default function Profile() {
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [profile, setProfile] = useState({
    fullName: 'Alex Thompson',
    email: 'alex.thompson@company.com',
    role: 'Senior Technical Recruiter',
    company: 'TechFlow Inc.',
    phone: '+1 (555) 0123-4567',
    location: 'San Francisco, CA',
    experienceLevel: '8+ Years',
    hiringDomain: 'Engineering, Product, Design',
    teamSize: '15 members',
    department: 'Talent Acquisition',
    completion: 85,
    stats: [
      { label: 'Total Interviews', value: '1,284', icon: 'video_chat', color: 'text-blue-600', bg: 'bg-blue-50' },
      { label: 'Candidates Hired', value: '156', icon: 'person_add', color: 'text-emerald-600', bg: 'bg-emerald-50' },
      { label: 'Active Job Openings', value: '12', icon: 'work', color: 'text-amber-600', bg: 'bg-amber-50' },
      { label: 'Avg Match Score', value: '84%', icon: 'analytics', color: 'text-indigo-600', bg: 'bg-indigo-50' },
    ]
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProfile(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = () => {
    setIsSaving(true);
    // Simulate API call
    setTimeout(() => {
      setIsSaving(false);
      setIsEditing(false);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    }, 1500);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12 relative">
      {/* Success Notification */}
      {showSuccess && (
        <div className="fixed top-20 right-6 z-50 animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="bg-emerald-500 text-white px-6 py-3 rounded-2xl shadow-lg flex items-center gap-3">
            <span className="material-symbols-outlined">check_circle</span>
            <span className="font-bold text-sm">Profile updated successfully!</span>
          </div>
        </div>
      )}

      {/* Page Title & Completion Indicator */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Recruiter Profile</h1>
          <p className="text-sm text-gray-500 mt-1">View and manage your professional recruiter identity.</p>
        </div>

      </div>

      {/* 1. TOP PROFILE SUMMARY CARD */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8">
        <div className="flex flex-col md:flex-row items-center md:items-start gap-6 md:gap-8 text-center md:text-left">
          {/* Large Avatar */}
          <div className="relative group">
            <div className="h-32 w-32 rounded-3xl border-4 border-white overflow-hidden shadow-md group-hover:shadow-lg transition-all duration-300">
              <img 
                alt="Profile avatar" 
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" 
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuDmvBX-647LA6O6SIxndP35O-gyyWWjhbQDE5zZU-AprQZijFLPhOU7d6TNzZLX7MA5S1pXbrPZNawPbMdwUMhudKoaKDHiR-liCZ9yCDmQw6JNMy6Qqw8152Ym-mQ6VOnCKm3EUgkExjSXurU23AFGCfDgynLfxUYMKyNWlYWS-EfTjZjYEzKNNiiX8OpSW4oIfQ3okofRLPTOHLrbRrQQIHivtX0-8vbQIaKshHJDeKENclpRaQafLg5vnppQpf9cuifRg_PaqxE" 
              />
              {/* Status Indicator */}
              <div className="absolute bottom-1 right-1 w-6 h-6 bg-emerald-500 border-4 border-white rounded-full"></div>
            </div>
            {/* Upload/Change Avatar Button */}
            <button className="absolute -bottom-2 -right-2 bg-white p-2 rounded-xl border border-gray-100 shadow-sm text-gray-600 hover:text-blue-600 hover:shadow-md transition-all cursor-pointer">
              <span className="material-symbols-outlined text-sm">photo_camera</span>
            </button>
          </div>

          <div className="flex-1 space-y-3">
            <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-4">
              <h2 className="text-3xl font-bold text-gray-900 leading-tight">{profile.fullName}</h2>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-100">
                Senior Recruiter
              </span>
            </div>
            
            <div className="flex flex-wrap justify-center md:justify-start items-center gap-x-6 gap-y-2 text-gray-600">
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-lg text-gray-400">business</span>
                <span className="text-sm font-medium">{profile.company}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-lg text-gray-400">location_on</span>
                <span className="text-sm">{profile.location}</span>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap justify-center md:justify-start gap-2">
              <div className="bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100 text-[13px] font-medium text-gray-700 flex items-center gap-1.5">
                <span className="material-symbols-outlined text-xs text-blue-500">verified</span>
                Hiring Team Lead
              </div>
              <div className="bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100 text-[13px] font-medium text-gray-700">
                8+ years exp.
              </div>
            </div>
          </div>

          <div className="w-full md:w-auto">
            <button 
              onClick={() => {
                console.log('Toggle Editing:', !isEditing);
                setIsEditing(!isEditing);
              }}
              className={`w-full md:w-auto flex items-center justify-center gap-2 px-6 py-2.5 text-white font-semibold rounded-xl shadow-sm hover:shadow transition-all group ${isEditing ? 'bg-gray-600 hover:bg-gray-700' : 'bg-blue-600 hover:bg-blue-700'}`}
            >
              <span className="material-symbols-outlined text-[20px] group-hover:rotate-12 transition-transform">
                {isEditing ? 'close' : 'edit'}
              </span>
              {isEditing ? 'Cancel Editing' : 'Edit Profile'}
            </button>
          </div>
        </div>
      </div>

      {/* 2. RECRUITER STATISTICS SECTION */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {profile.stats.map((stat, i) => (
          <div key={i} className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 hover:border-blue-200 transition-colors group">
            <div className="flex items-center justify-between mb-3">
              <div className={`${stat.bg} ${stat.color} p-2 rounded-xl`}>
                <span className="material-symbols-outlined text-[22px]">{stat.icon}</span>
              </div>
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Global</span>
            </div>
            <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
            <div className="text-xs font-semibold text-gray-500 mt-0.5">{stat.label}</div>
            <div className="mt-3 w-full h-1 bg-gray-50 rounded-full overflow-hidden">
              <div className={`h-full ${stat.color.replace('text', 'bg')} opacity-40 w-2/3`}></div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Info Sections */}
        <div className="lg:col-span-2 space-y-6">
          {/* 3. PERSONAL INFORMATION SECTION */}
          <section className={`bg-white rounded-2xl shadow-sm border overflow-hidden transition-all duration-300 ${isEditing ? 'border-blue-300 ring-4 ring-blue-50/50' : 'border-gray-100'}`}>
            <div className="px-6 py-4 border-b border-gray-50 flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <span className="material-symbols-outlined text-blue-600">person</span>
                Personal Information
              </h3>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wider px-1">Full Name</label>
                  <input 
                    type="text" 
                    name="fullName"
                    value={profile.fullName}
                    onChange={handleChange}
                    disabled={!isEditing}
                    className={`w-full px-4 py-2.5 border rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all text-sm font-medium ${isEditing ? 'bg-white border-blue-200 shadow-sm' : 'bg-gray-50/50 border-gray-200 text-gray-600 cursor-not-allowed'}`}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wider px-1">Email Address</label>
                  <input 
                    type="email" 
                    name="email"
                    value={profile.email}
                    onChange={handleChange}
                    disabled={!isEditing}
                    className={`w-full px-4 py-2.5 border rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all text-sm font-medium ${isEditing ? 'bg-white border-blue-200 shadow-sm' : 'bg-gray-50/50 border-gray-200 text-gray-600 cursor-not-allowed'}`}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wider px-1">Phone Number</label>
                  <input 
                    type="text" 
                    name="phone"
                    value={profile.phone}
                    onChange={handleChange}
                    disabled={!isEditing}
                    className={`w-full px-4 py-2.5 border rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all text-sm font-medium ${isEditing ? 'bg-white border-blue-200 shadow-sm' : 'bg-gray-50/50 border-gray-200 text-gray-600 cursor-not-allowed'}`}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wider px-1">Primary Location</label>
                  <input 
                    type="text" 
                    name="location"
                    value={profile.location}
                    onChange={handleChange}
                    disabled={!isEditing}
                    className={`w-full px-4 py-2.5 border rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all text-sm font-medium ${isEditing ? 'bg-white border-blue-200 shadow-sm' : 'bg-gray-50/50 border-gray-200 text-gray-600 cursor-not-allowed'}`}
                  />
                </div>
              </div>
            </div>
          </section>

          {/* 4. PROFESSIONAL INFORMATION SECTION */}
          <section className={`bg-white rounded-2xl shadow-sm border overflow-hidden transition-all duration-300 ${isEditing ? 'border-blue-300 ring-4 ring-blue-50/50' : 'border-gray-100'}`}>
            <div className="px-6 py-4 border-b border-gray-50 flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <span className="material-symbols-outlined text-blue-600">badge</span>
                Professional Information
              </h3>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wider px-1">Current Role</label>
                  <input 
                    type="text" 
                    name="role"
                    value={profile.role}
                    onChange={handleChange}
                    disabled={!isEditing}
                    className={`w-full px-4 py-2.5 border rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all text-sm font-medium ${isEditing ? 'bg-white border-blue-200 shadow-sm' : 'bg-gray-50/50 border-gray-200 text-gray-600 cursor-not-allowed'}`}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wider px-1">Organization</label>
                  <input 
                    type="text" 
                    name="company"
                    value={profile.company}
                    onChange={handleChange}
                    disabled={!isEditing}
                    className={`w-full px-4 py-2.5 border rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all text-sm font-medium ${isEditing ? 'bg-white border-blue-200 shadow-sm' : 'bg-gray-50/50 border-gray-200 text-gray-600 cursor-not-allowed'}`}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wider px-1">Hiring Domain</label>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {profile.hiringDomain.split(', ').map((tag, i) => (
                      <span key={i} className="px-3 py-1 bg-gray-50 text-gray-600 text-[12px] font-bold rounded-lg border border-gray-100 uppercase tracking-tighter">
                        {tag}
                      </span>
                    ))}
                    {isEditing && (
                      <button className="px-3 py-1 border border-dashed border-blue-300 text-blue-600 text-[12px] font-bold rounded-lg hover:bg-blue-50 transition-colors">
                        + ADD
                      </button>
                    )}
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wider px-1">Team Size</label>
                  <input 
                    type="text" 
                    name="teamSize"
                    value={profile.teamSize}
                    onChange={handleChange}
                    disabled={!isEditing}
                    className={`w-full px-4 py-2.5 border rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all text-sm font-medium ${isEditing ? 'bg-white border-blue-200 shadow-sm' : 'bg-gray-50/50 border-gray-200 text-gray-600 cursor-not-allowed'}`}
                  />
                </div>
              </div>
              
              {isEditing && (
                <div className="mt-8 flex justify-end gap-3">
                  <button 
                    onClick={() => setIsEditing(false)}
                    className="px-6 py-2 text-sm font-bold text-gray-500 hover:text-gray-700 transition-colors uppercase tracking-wider"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={handleSave}
                    disabled={isSaving}
                    className="px-8 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-xl shadow-md transition-all uppercase tracking-wider flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                  >
                    {isSaving ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        Saving...
                      </>
                    ) : 'Save Changes'}
                  </button>
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Right Column: Settings Section */}
        <div className="space-y-6">
          {/* 5. ACCOUNT & SECURITY SECTION */}
          <section className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-50">
              <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <span className="material-symbols-outlined text-blue-600">security</span>
                Security
              </h3>
            </div>
            <div className="p-2">
              <button className="w-full flex items-center justify-between p-4 hover:bg-gray-50 rounded-xl transition-colors group">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                    <span className="material-symbols-outlined text-[20px]">lock</span>
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-bold text-gray-900">Change Password</p>
                    <p className="text-[11px] text-gray-500 font-medium">Update your security credentials</p>
                  </div>
                </div>
                <span className="material-symbols-outlined text-gray-300 group-hover:text-blue-500 transition-colors">chevron_right</span>
              </button>
              
              <button className="w-full flex items-center justify-between p-4 hover:bg-gray-50 rounded-xl transition-colors group">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                    <span className="material-symbols-outlined text-[20px]">notifications</span>
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-bold text-gray-900">Notifications</p>
                    <p className="text-[11px] text-gray-500 font-medium">Manage alert preferences</p>
                  </div>
                </div>
                <span className="material-symbols-outlined text-gray-300 group-hover:text-blue-500 transition-colors">chevron_right</span>
              </button>


            </div>
          </section>

          {/* Quick Support Card */}
          <div className="bg-gradient-to-br from-blue-600 to-blue-800 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden group">
            <div className="relative z-10">
              <h4 className="text-lg font-bold mb-1">Need help?</h4>
              <p className="text-blue-100 text-xs mb-4 leading-relaxed">Our support team is available 24/7 for technical assistance.</p>
              <button className="w-full py-2 bg-white text-blue-600 text-xs font-bold rounded-lg hover:bg-blue-50 transition-colors uppercase tracking-wider">
                Contact Support
              </button>
            </div>
            <span className="material-symbols-outlined absolute -bottom-6 -right-6 text-[120px] text-white/10 rotate-12 group-hover:rotate-0 transition-transform duration-700">
              support_agent
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
