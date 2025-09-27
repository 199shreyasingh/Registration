import './index.css';
import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate, Link, useSearchParams } from 'react-router-dom';

const API = 'http://localhost:4000/api';

function Shell({ children }: { children: React.ReactNode }) {
	return (
		<div className="min-h-screen bg-[#F3F4F6]">
			<div className="max-w-2xl mx-auto py-10 px-4">
				{children}
			</div>
		</div>
	);
}

function Panel({ children }: { children: React.ReactNode }) {
	return (
		<div className="bg-white rounded-2xl shadow-lg p-8 border border-slate-200">
			{children}
		</div>
	);
}

function Heading({ title, subtitle }: { title: string; subtitle?: string }) {
	return (
		<div className="text-center mb-8">
			<h1 className="text-4xl font-bold text-slate-900">{title}</h1>
			{subtitle && <p className="text-slate-500 mt-2">{subtitle}</p>}
		</div>
	);
}

function Label({ children }: { children: React.ReactNode }) {
	return <label className="text-slate-700 text-sm mb-1">{children}</label>;
}

function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
	return <input {...props} className={`w-full rounded-xl border border-slate-200 px-4 py-3 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400 ${props.className || ''}`} />;
}

function PrimaryButton({ children, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
	return <button {...props} className={`w-full rounded-xl bg-[#2356c8] hover:bg-[#1f4db6] text-white font-semibold px-4 py-3 transition ${props.className || ''}`}>{children}</button>;
}

function GhostButton({ children, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
	return <button {...props} className={`rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 px-4 py-3 ${props.className || ''}`}>{children}</button>;
}

function useAuth() {
	const [token, setToken] = React.useState<string | null>(() => localStorage.getItem('token'));
	React.useEffect(() => { if (token) localStorage.setItem('token', token); else localStorage.removeItem('token'); }, [token]);
	return { token, setToken };
}

function Register() {
	const { setToken } = useAuth();
	const [first, setFirst] = React.useState('');
	const [last, setLast] = React.useState('');
	const [email, setEmail] = React.useState('');
	const [password, setPassword] = React.useState('');
	const [loading, setLoading] = React.useState(false);
	const submit = async (e: React.FormEvent) => {
		e.preventDefault(); setLoading(true);
		try {
			const full_name = `${first} ${last}`.trim();
			const r = await fetch(`${API}/auth/register`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password, full_name }) });
			const d = await r.json();
			if (r.ok) { setToken(d.token); window.location.href = '/profile'; } else { alert(d.error || 'Error'); }
		} finally { setLoading(false); }
	};
	return (
		<Shell>
			<Panel>
				<Heading title="Sign Up" subtitle="All in One Unified Ecosystem" />
				<form className="grid gap-5" onSubmit={submit}>
					<div>
						<Label>First Name</Label>
						<Input placeholder="Enter your first name" value={first} onChange={(e) => setFirst(e.target.value)} required />
					</div>
					<div>
						<Label>Last Name</Label>
						<Input placeholder="Enter your last name" value={last} onChange={(e) => setLast(e.target.value)} required />
					</div>
					<div>
						<Label>Email address</Label>
						<Input placeholder="Enter your Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
					</div>
					<div>
						<Label>Password</Label>
						<Input placeholder="Create a password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
					</div>
					<PrimaryButton disabled={loading}>{loading ? 'Please wait…' : 'Next'}</PrimaryButton>
				</form>
				<p className="text-center text-slate-600 mt-6">Already have an account? <Link to="/login" className="text-[#2356c8] font-semibold">Sign in</Link></p>
			</Panel>
		</Shell>
	);
}

function Login() {
	const { setToken } = useAuth();
	const [email, setEmail] = React.useState('');
	const [password, setPassword] = React.useState('');
	const [loading, setLoading] = React.useState(false);
	const submit = async (e: React.FormEvent) => {
		e.preventDefault(); setLoading(true);
		try {
			const r = await fetch(`${API}/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) });
			const d = await r.json();
			if (r.ok) { setToken(d.token); window.location.href = '/profile'; } else { alert(d.error || 'Error'); }
		} finally { setLoading(false); }
	};
	return (
		<Shell>
			<Panel>
				<Heading title="Sign In" subtitle="All-in-One Ecosystem" />
				<form className="grid gap-5" onSubmit={submit}>
					<div>
						<Label>Email Address</Label>
						<Input placeholder="Enter your Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
					</div>
					<div>
						<Label>Password</Label>
						<Input placeholder="Enter your Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
					</div>
					<PrimaryButton disabled={loading}>{loading ? 'Please wait…' : 'Log in to Continue'}</PrimaryButton>
				</form>
				<div className="flex items-center justify-between mt-4">
					<Link to="/forgot-password" className="text-slate-600">Forgot password?</Link>
					<p className="text-slate-600">New here? <Link to="/register" className="text-[#2356c8] font-semibold">Sign up</Link></p>
				</div>
			</Panel>
		</Shell>
	);
}

function ForgotPassword() {
	const [email, setEmail] = React.useState('');
	const [sent, setSent] = React.useState<string | null>(null);
	const submit = async (e: React.FormEvent) => {
		e.preventDefault();
		const r = await fetch(`${API}/auth/forgot-password`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email }) });
		const d = await r.json();
		setSent(d.reset_link || 'Check your email for the reset link.');
	};
	return (
		<Shell>
			<Panel>
				<Heading title="Reset password" subtitle="We'll send a reset link" />
				<form className="grid gap-5" onSubmit={submit}>
					<div>
						<Label>Email Address</Label>
						<Input placeholder="Enter your Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
					</div>
					<PrimaryButton>Send reset link</PrimaryButton>
				</form>
				{sent && <div className="mt-4 text-sm text-slate-700 break-all">Reset link: <a className="text-[#2356c8]" href={sent}>{sent}</a></div>}
			</Panel>
		</Shell>
	);
}

function ResetPassword() {
	const [search] = useSearchParams();
	const token = search.get('token') || '';
	const [password, setPassword] = React.useState('');
	const submit = async (e: React.FormEvent) => {
		e.preventDefault();
		const r = await fetch(`${API}/auth/reset-password`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token, password }) });
		if (r.ok) { alert('Password updated'); window.location.href = '/login'; } else { const d = await r.json(); alert(d.error || 'Error'); }
	};
	return (
		<Shell>
			<Panel>
				<Heading title="Set a new password" />
				<form className="grid gap-5" onSubmit={submit}>
					<div>
						<Label>New Password</Label>
						<Input placeholder="New password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
					</div>
					<PrimaryButton>Update password</PrimaryButton>
				</form>
			</Panel>
		</Shell>
	);
}

function ProfileCard({ profile }: { profile: any }) {
	const initials = (profile?.full_name || profile?.email || 'U')
		.split(' ')
		.map((s: string) => s.charAt(0).toUpperCase())
		.slice(0, 2)
		.join('');
	return (
		<div className="flex items-center gap-6">
			<div className="h-16 w-16 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-xl font-bold">
				{initials}
			</div>
			<div className="flex-1">
				<p className="text-slate-900 text-lg font-semibold">{profile?.full_name || 'Unnamed User'}</p>
				<p className="text-slate-600 text-sm">{profile?.email}</p>
				<p className="text-slate-500 text-xs mt-1">Member since {new Date(profile?.created_at).toLocaleString()}</p>
			</div>
		</div>
	);
}

function Profile() {
	const [token, setToken] = React.useState<string | null>(() => localStorage.getItem('token'));
	const [profile, setProfile] = React.useState<any>(null);
	const [fullName, setFullName] = React.useState('');
	React.useEffect(() => {
		if (!token) return;
		fetch(`${API}/profile`, { headers: { Authorization: `Bearer ${token}` } })
			.then((r) => r.json())
			.then((p) => { setProfile(p); setFullName(p?.full_name || ''); });
	}, [token]);
	const save = async () => {
		const r = await fetch(`${API}/profile`, { method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ full_name: fullName }) });
		if (r.ok) alert('Saved'); else { const d = await r.json(); alert(d.error || 'Error'); }
	};
	if (!token) return <Navigate to="/login" replace />;
	return (
		<Shell>
			<Panel>
				<Heading title="Profile" />
				{profile && <ProfileCard profile={profile} />}
				<div className="grid gap-3 mt-6">
					<Label>Full name</Label>
					<Input value={fullName} onChange={(e) => setFullName(e.target.value)} />
					<div className="flex gap-3">
						<PrimaryButton onClick={save} className="w-auto px-6">Save</PrimaryButton>
						<GhostButton onClick={() => { setToken(null); localStorage.removeItem('token'); window.location.href = '/login'; }} className="w-auto px-6">Logout</GhostButton>
					</div>
				</div>
			</Panel>
		</Shell>
	);
}

function App() {
	return (
		<BrowserRouter>
			<Routes>
				<Route path="/" element={<Navigate to="/login" replace />} />
				<Route path="/login" element={<Login />} />
				<Route path="/register" element={<Register />} />
				<Route path="/forgot-password" element={<ForgotPassword />} />
				<Route path="/reset-password" element={<ResetPassword />} />
				<Route path="/profile" element={<Profile />} />
				<Route path="*" element={<Navigate to="/login" replace />} />
			</Routes>
		</BrowserRouter>
	);
}

const root = createRoot(document.getElementById('root')!);
root.render(<App />);
