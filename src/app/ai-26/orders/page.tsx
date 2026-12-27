'use client';

import { useEffect, useState } from 'react';
import { CheckCircle2, XCircle, Clock, RefreshCw, Users, CreditCard, Trash2, Key, UserPlus, Award, Truck } from 'lucide-react';

type Order = {
    id: string;
    email: string;
    transactionId: string;
    amount: number;
    plan: string | null;
    status: string;
    createdAt: string;
};

type CertificateOrder = {
    id: string;
    studentName: string;
    certificateTitle: string;
    certificateCode: string;
    phone: string;
    address: string;
    zone: 'inside_dhaka' | 'outside_dhaka';
    fee: number;
    txId: string;
    status: 'PENDING' | 'CONFIRMED' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
    createdAt: string;
};

type CourseAdmission = {
    id: string;
    admissionCode: string;
    studentName: string;
    whatsapp: string;
    email: string;
    profession: string;
    courseTitle: string;
    regularFee: number;
    fee: number;
    paymentMethod: 'bkash' | 'nagad' | 'rocket' | 'later';
    senderNumber: string;
    txId: string;
    status: 'PENDING' | 'CONFIRMED' | 'CANCELLED';
    createdAt: string;
};

type User = {
    id: string;
    email: string;
    password?: string | null;
    isSubscribed: boolean;
    plan: string | null;
    subscriptionEnd: string | null;
    createdAt: string;
};

const PLAN_LABELS: Record<string, string> = {
    phonics: 'Phonics 4-Books (৳199 Lifetime)',
    how_to_read: 'How to Read English (৳149 Lifetime)',
    oxford_3000: 'Oxford 3000™ Pack (৳149 Lifetime)',
    ipa_phonetics: 'IPA 44 Sounds Master (৳199 Lifetime)',
    grammar_pro: 'Grammar Mastery (৳199/মাস)',
    spoken: 'Spoken English (৳199)',
    ielts_spoken: 'IELTS + Spoken (৳499)',
    unlimited_chat: 'Unlimited AI Chat (৳799)',
    reading_pronunciation: 'Reading & Pronunciation (৳1,500)',
};

type Voucher = {
    id: string;
    code: string;
    productId: string;
    label: string;
    usedByEmail: string | null;
    usedAt: string | null;
    createdAt: string;
};

const STATUS_COLORS: Record<string, string> = {
    PENDING: 'bg-amber-100 text-amber-700 border border-amber-200',
    APPROVED: 'bg-emerald-100 text-emerald-700 border border-emerald-200',
    REJECTED: 'bg-red-100 text-red-700 border border-red-200',
};

export default function AdminDashboardPage() {
    const [activeTab, setActiveTab] = useState<'orders' | 'admissions' | 'students' | 'add_student' | 'certificates' | 'vouchers'>('orders');
    const [orders, setOrders] = useState<Order[]>([]);
    const [admissions, setAdmissions] = useState<CourseAdmission[]>([]);
    const [certOrders, setCertOrders] = useState<CertificateOrder[]>([]);
    const [vouchers, setVouchers] = useState<Voucher[]>([]);
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState<string | null>(null);
    const [message, setMessage] = useState('');

    // Voucher generator state
    const [vProduct, setVProduct] = useState<'phonics' | 'how_to_read' | 'oxford_3000' | 'ipa_phonetics' | 'spoken' | 'ielts_spoken'>('phonics');
    const [vCount, setVCount] = useState<number>(10);
    const [generatingVouchers, setGeneratingVouchers] = useState(false);

    // Add Student Form State
    const [newEmail, setNewEmail] = useState('');
    const [newPassword, setNewPassword] = useState('123456');
    const [newPlan, setNewPlan] = useState('spoken');
    const [newSubscribed, setNewSubscribed] = useState(true);

    const fetchData = async () => {
        setLoading(true);
        setMessage('');
        try {
            // Fetch Orders
            const ordersRes = await fetch('/api/ai-26/payment-requests');
            const ordersData = await ordersRes.json();
            setOrders(ordersData.items || []);

            // Fetch Users
            const usersRes = await fetch('/api/ai-26/users');
            const usersData = await usersRes.json();
            setUsers(usersData.items || []);

            // Fetch Hardcopy Certificate Courier Orders
            const certRes = await fetch('/api/certificate-orders');
            if (certRes.ok) {
                const certData = await certRes.json();
                setCertOrders(certData.items || []);
            }

            // Fetch Course Admissions (21 Jan Batch etc.)
            const admRes = await fetch('/api/course-admissions');
            if (admRes.ok) {
                const admData = await admRes.json();
                setAdmissions(admData.items || []);
            }

            // Fetch Printable Book Vouchers
            const vRes = await fetch('/api/ai-26/vouchers');
            if (vRes.ok) {
                const vData = await vRes.json();
                setVouchers(vData.items || []);
            }
        } catch {
            setMessage('Failed to load data.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const updateOrderStatus = async (id: string, status: 'APPROVED' | 'REJECTED') => {
        setUpdating(id);
        try {
            const res = await fetch('/api/ai-26/payment-requests', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id, status }),
            });
            if (res.ok) {
                setOrders(prev => prev.map(o => o.id === id ? { ...o, status } : o));
                setMessage(`${status === 'APPROVED' ? '✅ Order Approved' : '❌ Order Rejected'}!`);
                setTimeout(() => setMessage(''), 3000);
                fetchData(); // Reload to sync users
            }
        } catch {
            setMessage('Update failed.');
        } finally {
            setUpdating(null);
        }
    };

    const toggleStudentSubscription = async (user: User) => {
        setUpdating(user.id);
        const nextState = !user.isSubscribed;
        try {
            const res = await fetch('/api/ai-26/users', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    id: user.id,
                    isSubscribed: nextState,
                    plan: user.plan || 'spoken'
                }),
            });
            if (res.ok) {
                setUsers(prev => prev.map(u => u.id === user.id ? { ...u, isSubscribed: nextState, subscriptionEnd: nextState ? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() : null } : u));
                setMessage(`Student subscription ${nextState ? 'Activated' : 'Deactivated'}!`);
                setTimeout(() => setMessage(''), 3000);
            }
        } catch {
            setMessage('Failed to update student.');
        } finally {
            setUpdating(null);
        }
    };

    const resetStudentPassword = async (userId: string) => {
        const newPass = prompt('নতুন পাসওয়ার্ড টাইপ করুন:', '123456');
        if (!newPass) return;
        setUpdating(userId);
        try {
            const res = await fetch('/api/ai-26/users', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id: userId, password: newPass }),
            });
            if (res.ok) {
                setUsers(prev => prev.map(u => u.id === userId ? { ...u, password: newPass } : u));
                setMessage('✅ পাসওয়ার্ড Reset সফল হয়েছে!');
                setTimeout(() => setMessage(''), 3000);
            }
        } catch {
            setMessage('Failed to reset password.');
        } finally {
            setUpdating(null);
        }
    };

    const deleteStudent = async (userId: string) => {
        if (!confirm('আপনি কি নিশ্চিত যে এই শিক্ষার্থীর অ্যাকাউন্ট ডিলিট করতে চান? (সব প্রগ্রেস ও চ্যাট হিস্টোরি মুছে যাবে!)')) return;
        setUpdating(userId);
        try {
            const res = await fetch(`/api/ai-26/users?id=${userId}`, {
                method: 'DELETE'
            });
            if (res.ok) {
                setUsers(prev => prev.filter(u => u.id !== userId));
                setMessage('❌ শিক্ষার্থী অ্যাকাউন্ট ডিলিট করা হয়েছে!');
                setTimeout(() => setMessage(''), 3000);
            }
        } catch {
            setMessage('Failed to delete student.');
        } finally {
            setUpdating(null);
        }
    };

    const createStudent = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await fetch('/api/ai-26/users', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: newEmail,
                    password: newPassword,
                    plan: newPlan,
                    isSubscribed: newSubscribed
                }),
            });
            const data = await res.json();
            if (res.ok) {
                setMessage('✅ নতুন শিক্ষার্থী সফলভাবে যোগ করা হয়েছে!');
                setNewEmail('');
                setNewPassword('123456');
                fetchData();
                setActiveTab('students');
            } else {
                setMessage(`Error: ${data.error}`);
            }
        } catch {
            setMessage('Failed to create student.');
        } finally {
            setLoading(false);
        }
    };

    const pendingOrders = orders.filter(o => o.status === 'PENDING');

    return (
        <div className="min-h-screen bg-[#f8fafc] text-slate-800">
            {/* Top Branding Header */}
            <div className="bg-gradient-to-r from-slate-900 to-indigo-950 px-6 py-8 text-white border-b border-indigo-900/40">
                <div className="mx-auto max-w-6xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                        <h1 className="text-3xl font-black tracking-tight">LearnCareBD AI Admin</h1>
                        <p className="text-indigo-200 text-sm mt-1">Course ম্যানেজমেন্ট, Payment অনুমোদন এবং শিক্ষার্থীদের ডেটাবেজ</p>
                    </div>
                    <button
                        onClick={fetchData}
                        className="flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/25 backdrop-blur transition-all"
                    >
                        <RefreshCw size={15} /> Refresh Data
                    </button>
                </div>
            </div>

            <div className="mx-auto max-w-6xl px-6 py-8">
                {/* Statistics Overview Grid */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">পেন্ডিং অর্ডার (Pending)</p>
                        <p className="text-3xl font-black text-amber-600 mt-2">{pendingOrders.length}</p>
                    </div>
                    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">মোট Payment (Orders)</p>
                        <p className="text-3xl font-black text-slate-900 mt-2">{orders.length}</p>
                    </div>
                    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">মোট শিক্ষার্থী (Students)</p>
                        <p className="text-3xl font-black text-indigo-600 mt-2">{users.length}</p>
                    </div>
                    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">প্রিমিয়াম শিক্ষার্থী (Paid)</p>
                        <p className="text-3xl font-black text-emerald-600 mt-2">
                            {users.filter(u => u.isSubscribed).length}
                        </p>
                    </div>
                </div>

                {/* Tabs Selector Navigation */}
                <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3 mb-6">
                    <button
                        onClick={() => setActiveTab('orders')}
                        className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === 'orders'
                                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/15'
                                : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
                            }`}
                    >
                        <CreditCard size={16} />
                        Payment অর্ডার ({orders.length})
                    </button>
                    <button
                        onClick={() => setActiveTab('admissions')}
                        className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === 'admissions'
                                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/15'
                                : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
                            }`}
                    >
                        <UserPlus size={16} />
                        Course ভর্তি আবেদন ({admissions.length})
                    </button>
                    <button
                        onClick={() => setActiveTab('students')}
                        className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === 'students'
                                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/15'
                                : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
                            }`}
                    >
                        <Users size={16} />
                        শিক্ষার্থী ডেটাবেজ ({users.length})
                    </button>
                    <button
                        onClick={() => setActiveTab('certificates')}
                        className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === 'certificates'
                                ? 'bg-amber-600 text-white shadow-md'
                                : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
                            }`}
                    >
                        <Award size={16} />
                        Certificate Hardcopy ({certOrders.length})
                    </button>
                    <button
                        onClick={() => setActiveTab('vouchers')}
                        className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === 'vouchers'
                                ? 'bg-rose-600 text-white shadow-md'
                                : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
                            }`}
                    >
                        <Key size={16} />
                        বইয়ের কোড (Vouchers: {vouchers.length})
                    </button>
                    <button
                        onClick={() => setActiveTab('add_student')}
                        className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === 'add_student'
                                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/15'
                                : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
                            }`}
                    >
                        <UserPlus size={16} />
                        নতুন শিক্ষার্থী যোগ
                    </button>
                </div>

                {message && (
                    <div className="mb-6 rounded-xl bg-indigo-50 border border-indigo-100 px-4 py-3.5 text-sm font-bold text-indigo-900 shadow-sm flex items-center justify-between">
                        <span>{message}</span>
                        <button onClick={() => setMessage('')} className="text-indigo-400 hover:text-indigo-700">✕</button>
                    </div>
                )}

                {loading ? (
                    <div className="text-center py-20 text-slate-400 font-medium">লোড হচ্ছে, অনুগ্রহ করে অপেক্ষা করুন...</div>
                ) : (
                    <>
                        {/* Tab 1: Orders */}
                        {activeTab === 'orders' && (
                            <div className="space-y-6">
                                {pendingOrders.length > 0 && (
                                    <div>
                                        <h3 className="text-xs font-black uppercase tracking-widest text-amber-600 mb-3">
                                            🔔 পেন্ডিং Payment ({pendingOrders.length})
                                        </h3>
                                        <div className="grid gap-3">
                                            {pendingOrders.map(order => (
                                                <OrderCard key={order.id} order={order} updating={updating} onUpdate={updateOrderStatus} />
                                            ))}
                                        </div>
                                    </div>
                                )}

                                <div>
                                    <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-3">
                                        হিস্টরি (All Payment Records)
                                    </h3>
                                    <div className="grid gap-3">
                                        {orders.filter(o => o.status !== 'PENDING').length === 0 ? (
                                            <div className="bg-white border border-slate-200 rounded-2xl py-8 text-center text-slate-400 text-sm">কোনো পূর্ববর্তী রেকর্ড পাওয়া যায়নি।</div>
                                        ) : (
                                            orders.filter(o => o.status !== 'PENDING').map(order => (
                                                <OrderCard key={order.id} order={order} updating={updating} onUpdate={updateOrderStatus} />
                                            ))
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Tab 2: Students Database */}
                        {activeTab === 'students' && (
                            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left border-collapse text-sm">
                                        <thead>
                                            <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold">
                                                <th className="p-4">Email</th>
                                                <th className="p-4">Password</th>
                                                <th className="p-4">Subscribed Plan</th>
                                                <th className="p-4">End Date</th>
                                                <th className="p-4">Registered At</th>
                                                <th className="p-4 text-right">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {users.length === 0 ? (
                                                <tr>
                                                    <td colSpan={6} className="p-8 text-center text-slate-400 font-medium">কোনো শিক্ষার্থী নিবন্ধিত নেই।</td>
                                                </tr>
                                            ) : (
                                                users.map(user => {
                                                    const date = new Date(user.createdAt).toLocaleDateString('bn-BD', { day: 'numeric', month: 'short', year: 'numeric' });
                                                    const subEnd = user.subscriptionEnd ? new Date(user.subscriptionEnd).toLocaleDateString('bn-BD', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Expired/None';

                                                    return (
                                                        <tr key={user.id} className="hover:bg-slate-50/50">
                                                            <td className="p-4 font-bold text-slate-900">{user.email}</td>
                                                            <td className="p-4 text-xs font-mono text-slate-500">{user.password || '123456'}</td>
                                                            <td className="p-4">
                                                                <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${user.isSubscribed ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                                                                    {user.isSubscribed ? `${PLAN_LABELS[user.plan || ''] || user.plan || 'Active'}` : 'Not Subscribed'}
                                                                </span>
                                                            </td>
                                                            <td className="p-4 text-xs text-slate-500">{subEnd}</td>
                                                            <td className="p-4 text-xs text-slate-500">{date}</td>
                                                            <td className="p-4 text-right">
                                                                <div className="flex justify-end gap-1.5">
                                                                    <button
                                                                        onClick={() => toggleStudentSubscription(user)}
                                                                        disabled={updating === user.id}
                                                                        className={`rounded-lg px-2.5 py-1.5 text-xs font-bold border transition ${user.isSubscribed
                                                                                ? 'border-red-200 bg-red-50 text-red-600 hover:bg-red-100'
                                                                                : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                                                            }`}
                                                                        title="Subscription টগল করুন"
                                                                    >
                                                                        {user.isSubscribed ? 'Disable' : 'Enable'}
                                                                    </button>
                                                                    <button
                                                                        onClick={() => resetStudentPassword(user.id)}
                                                                        disabled={updating === user.id}
                                                                        className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-50"
                                                                        title="পাসওয়ার্ড বদলান"
                                                                    >
                                                                        <Key size={14} />
                                                                    </button>
                                                                    <button
                                                                        onClick={() => deleteStudent(user.id)}
                                                                        disabled={updating === user.id}
                                                                        className="rounded-lg border border-red-100 bg-red-50 p-1.5 text-red-500 hover:bg-red-100"
                                                                        title="অ্যাকাউন্ট ডিলিট"
                                                                    >
                                                                        <Trash2 size={14} />
                                                                    </button>
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    );
                                                })
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}

                        {/* Tab 3: Create Student Form */}
                        {activeTab === 'add_student' && (
                            <div className="mx-auto max-w-lg bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                                <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                                    <UserPlus size={18} className="text-indigo-600" />
                                    নতুন শিক্ষার্থী অ্যাকাউন্ট যুক্ত করুন
                                </h3>
                                <form onSubmit={createStudent} className="space-y-4">
                                    <div>
                                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">Email Address</label>
                                        <input
                                            type="email"
                                            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm focus:outline-none focus:border-indigo-500"
                                            placeholder="Enter student email"
                                            value={newEmail}
                                            onChange={e => setNewEmail(e.target.value)}
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">Password</label>
                                        <input
                                            type="text"
                                            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm focus:outline-none focus:border-indigo-500"
                                            placeholder="Enter student password"
                                            value={newPassword}
                                            onChange={e => setNewPassword(e.target.value)}
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">Select Subscription Plan</label>
                                        <select
                                            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm focus:outline-none focus:border-indigo-500"
                                            value={newPlan}
                                            onChange={e => setNewPlan(e.target.value)}
                                        >
                                            <option value="phonics">Phonics 4-Books (৳199 Lifetime)</option>
                                            <option value="how_to_read">How to Read English (৳149 Lifetime)</option>
                                            <option value="oxford_3000">Oxford 3000™ Pack (৳149 Lifetime)</option>
                                            <option value="grammar_pro">Grammar Mastery (৳199/মাস)</option>
                                            <option value="spoken">Spoken English (৳199)</option>
                                            <option value="ielts_spoken">IELTS + Spoken English (৳499)</option>
                                            <option value="unlimited_chat">Unlimited AI Chat (৳799)</option>
                                        </select>
                                    </div>
                                    <div className="flex items-center gap-2.5 pt-2">
                                        <input
                                            type="checkbox"
                                            id="newSubscribed"
                                            checked={newSubscribed}
                                            onChange={e => setNewSubscribed(e.target.checked)}
                                            className="h-4.5 w-4.5 text-indigo-600 border-slate-200 rounded focus:ring-indigo-500"
                                        />
                                        <label htmlFor="newSubscribed" className="text-sm font-semibold text-slate-700">অ্যাকাউন্টে ইনস্ট্যান্ট প্রিমিয়াম Subscription চালু করুন</label>
                                    </div>

                                    <button
                                        type="submit"
                                        className="w-full rounded-xl bg-indigo-600 py-3 text-sm font-black text-white hover:bg-indigo-500 mt-4 transition-all"
                                    >
                                        যুক্ত করুন (Create Student)
                                    </button>
                                </form>
                            </div>
                        )}

                        {activeTab === 'admissions' && (
                            <div className="space-y-3">
                                {admissions.length === 0 ? (
                                    <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center text-slate-500 font-bold">
                                        এখনো কোনো Course ভর্তি আবেদন জমা হয়নি।
                                    </div>
                                ) : (
                                    admissions.map((adm) => (
                                        <div key={adm.id} className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col sm:flex-row justify-between gap-4">
                                            <div className="space-y-1.5 min-w-0">
                                                <div className="flex items-center gap-2 flex-wrap">
                                                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black ${
                                                        adm.status === 'CONFIRMED'
                                                            ? 'bg-emerald-100 text-emerald-800'
                                                            : adm.status === 'CANCELLED'
                                                                ? 'bg-rose-100 text-rose-800'
                                                                : 'bg-amber-100 text-amber-800'
                                                    }`}>
                                                        {adm.status}
                                                    </span>
                                                    <span className="text-xs font-mono font-bold text-indigo-700">{adm.admissionCode}</span>
                                                    <span className="text-xs text-slate-400">{new Date(adm.createdAt).toLocaleString('bn-BD')}</span>
                                                </div>
                                                <p className="font-black text-slate-900 text-base">{adm.studentName} · <span className="text-indigo-700 font-bold text-xs">{adm.profession}</span></p>
                                                <p className="text-xs text-slate-600">{adm.courseTitle}</p>
                                                <div className="flex flex-wrap items-center gap-3 text-xs pt-0.5">
                                                    <a
                                                        href={`https://wa.me/${adm.whatsapp.replace(/[^0-9]/g, '').startsWith('0') ? '88' + adm.whatsapp.replace(/[^0-9]/g, '') : adm.whatsapp.replace(/[^0-9]/g, '')}`}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="font-bold text-emerald-700 hover:underline"
                                                    >
                                                        💬 WhatsApp: {adm.whatsapp}
                                                    </a>
                                                    <span className="text-slate-600">✉️ {adm.email}</span>
                                                </div>
                                                <p className="text-xs font-bold text-slate-800">
                                                    ৳{adm.fee} (Regular ৳{adm.regularFee}) · {adm.paymentMethod.toUpperCase()} {adm.senderNumber ? `(${adm.senderNumber})` : ''} · TxID: <span className="font-mono">{adm.txId}</span>
                                                </p>
                                            </div>
                                            <div className="flex flex-wrap items-center gap-2 shrink-0">
                                                {(['CONFIRMED', 'PENDING', 'CANCELLED'] as const).map((st) => (
                                                    <button
                                                        key={st}
                                                        type="button"
                                                        onClick={async () => {
                                                            const res = await fetch('/api/course-admissions', {
                                                                method: 'PATCH',
                                                                headers: { 'Content-Type': 'application/json' },
                                                                body: JSON.stringify({ id: adm.id, status: st }),
                                                            });
                                                            if (res.ok) {
                                                                setAdmissions(prev => prev.map(item => item.id === adm.id ? { ...item, status: st } : item));
                                                                setMessage(`✅ Admission ${adm.admissionCode} marked ${st}`);
                                                            }
                                                        }}
                                                        className={`px-3 py-1.5 rounded-xl text-[11px] font-black border cursor-pointer ${
                                                            adm.status === st
                                                                ? 'bg-emerald-600 text-white border-emerald-600'
                                                                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                                                        }`}
                                                    >
                                                        {st}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        )}

                        {activeTab === 'certificates' && (
                            <div className="space-y-4">
                                {certOrders.length === 0 ? (
                                    <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center text-slate-500 font-bold">
                                        এখনো কোনো Hardcopy Certificate কুরিয়ার অর্ডার আসেনি।
                                    </div>
                                ) : (
                                    certOrders.map((co) => (
                                        <div key={co.id} className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col sm:flex-row justify-between gap-4">
                                            <div className="space-y-1">
                                                <div className="flex items-center gap-2 flex-wrap">
                                                    <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-black">{co.status}</span>
                                                    <span className="text-xs font-mono font-bold text-indigo-700">{co.certificateCode}</span>
                                                    <span className="text-xs text-slate-400">{new Date(co.createdAt).toLocaleDateString('bn-BD')}</span>
                                                </div>
                                                <p className="font-black text-slate-900">{co.studentName} — {co.certificateTitle}</p>
                                                <p className="text-xs text-slate-600">📞 {co.phone} · 📍 {co.address}</p>
                                                <p className="text-xs font-bold text-emerald-700">
                                                    ৳{co.fee} ({co.zone === 'inside_dhaka' ? 'ঢাকার ভেতরে' : 'ঢাকার বাইরে'}) · TxID: {co.txId}
                                                </p>
                                            </div>
                                            <div className="flex items-center gap-2 shrink-0">
                                                {(['CONFIRMED', 'SHIPPED', 'DELIVERED'] as const).map((st) => (
                                                    <button
                                                        key={st}
                                                        type="button"
                                                        onClick={async () => {
                                                            const res = await fetch('/api/certificate-orders', {
                                                                method: 'PATCH',
                                                                headers: { 'Content-Type': 'application/json' },
                                                                body: JSON.stringify({ id: co.id, status: st }),
                                                            });
                                                            if (res.ok) {
                                                                setCertOrders(prev => prev.map(item => item.id === co.id ? { ...item, status: st } : item));
                                                                setMessage(`✅ Certificate #${co.certificateCode} marked ${st}`);
                                                            }
                                                        }}
                                                        className={`px-3 py-1.5 rounded-xl text-[11px] font-black border cursor-pointer ${
                                                            co.status === st
                                                                ? 'bg-emerald-600 text-white border-emerald-600'
                                                                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                                                        }`}
                                                    >
                                                        {st}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        )}

                        {activeTab === 'vouchers' && (
                            <div className="space-y-6">
                                <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                                    <div>
                                        <h3 className="text-lg font-black text-slate-900">🎟️ প্রিন্টেড বইয়ের সাথে ফ্রি Digital Pack কোড জেনারেটর</h3>
                                        <p className="text-xs text-slate-500 mt-1">
                                            কুরিয়ার বা অফলাইনে Phonics ৪-বই অথবা Oxford 3000 বই দিলে প্রতিটি বইয়ের জন্য ইউনিক ওয়ান-টাইম কোড তৈরি করে প্রিন্ট করুন। শিক্ষার্থী `/dashboard/account` থেকে রিডিম করতে পারবে।
                                        </p>
                                    </div>
                                    <div className="flex flex-wrap items-end gap-3">
                                        <div>
                                            <label className="text-xs font-bold text-slate-500 block mb-1">প্যাক নির্বাচন</label>
                                            <select
                                                value={vProduct}
                                                onChange={(e) => setVProduct(e.target.value as any)}
                                                className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold text-slate-800"
                                            >
                                                <option value="phonics">Phonics 4-Books Digital Pack</option>
                                                <option value="how_to_read">How to Read English Digital Pack</option>
                                                <option value="oxford_3000">Oxford 3000™ Word Pack</option>
                                                <option value="ipa_phonetics">IPA 44 Sounds &amp; Phonetics Master</option>
                                                <option value="spoken">Spoken English Pro</option>
                                                <option value="ielts_spoken">IELTS + Spoken Combo</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className="text-xs font-bold text-slate-500 block mb-1">কতগুলো কোড?</label>
                                            <input
                                                type="number"
                                                min={1}
                                                max={100}
                                                value={vCount}
                                                onChange={(e) => setVCount(Number(e.target.value || 10))}
                                                className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold w-28"
                                            />
                                        </div>
                                        <button
                                            type="button"
                                            disabled={generatingVouchers}
                                            onClick={async () => {
                                                setGeneratingVouchers(true);
                                                try {
                                                    const res = await fetch('/api/ai-26/vouchers', {
                                                        method: 'POST',
                                                        headers: { 'Content-Type': 'application/json' },
                                                        body: JSON.stringify({ productId: vProduct, count: vCount }),
                                                    });
                                                    const d = await res.json();
                                                    if (res.ok && d.items) {
                                                        setVouchers((prev) => [...d.items, ...prev]);
                                                        setMessage(`✅ ${d.items.length}টি নতুন কোড তৈরি হয়েছে!`);
                                                    }
                                                } finally {
                                                    setGeneratingVouchers(false);
                                                }
                                            }}
                                            className="rounded-xl bg-rose-600 hover:bg-rose-500 text-white px-5 py-2.5 text-sm font-black cursor-pointer disabled:opacity-50"
                                        >
                                            {generatingVouchers ? 'তৈরি হচ্ছে...' : '+ কোড জেনারেট করুন'}
                                        </button>
                                    </div>
                                </div>

                                <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
                                    <table className="w-full text-left text-xs sm:text-sm">
                                        <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                                            <tr>
                                                <th className="px-4 py-3 font-black">Code</th>
                                                <th className="px-4 py-3 font-black">Product</th>
                                                <th className="px-4 py-3 font-black">Status / Used By</th>
                                                <th className="px-4 py-3 text-right font-black">Action</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {vouchers.map((v) => (
                                                <tr key={v.id}>
                                                    <td className="px-4 py-3 font-mono font-black text-indigo-700">{v.code}</td>
                                                    <td className="px-4 py-3 font-bold text-slate-700">{v.label}</td>
                                                    <td className="px-4 py-3">
                                                        {v.usedByEmail ? (
                                                            <span className="rounded-full bg-emerald-100 text-emerald-800 px-2.5 py-0.5 text-[11px] font-bold">
                                                                Used: {v.usedByEmail}
                                                            </span>
                                                        ) : (
                                                            <span className="rounded-full bg-amber-100 text-amber-800 px-2.5 py-0.5 text-[11px] font-bold">
                                                                Available (অব্যবহৃত)
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td className="px-4 py-3 text-right space-x-2">
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                navigator.clipboard.writeText(v.code);
                                                                setMessage(`Copied: ${v.code}`);
                                                            }}
                                                            className="text-indigo-600 font-bold hover:underline"
                                                        >
                                                            Copy
                                                        </button>
                                                        {!v.usedByEmail && (
                                                            <button
                                                                type="button"
                                                                onClick={async () => {
                                                                    await fetch(`/api/ai-26/vouchers?id=${v.id}`, { method: 'DELETE' });
                                                                    setVouchers((prev) => prev.filter((x) => x.id !== v.id));
                                                                }}
                                                                className="text-rose-600 font-bold hover:underline"
                                                            >
                                                                Delete
                                                            </button>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                            {vouchers.length === 0 && (
                                                <tr>
                                                    <td colSpan={4} className="px-4 py-8 text-center text-slate-400 font-bold">
                                                        এখনো কোনো কোড তৈরি করা হয়নি।
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}

function OrderCard({ order, updating, onUpdate }: {
    order: Order;
    updating: string | null;
    onUpdate: (id: string, status: 'APPROVED' | 'REJECTED') => void;
}) {
    const date = new Date(order.createdAt).toLocaleString('bn-BD', {
        day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'
    });

    return (
        <div className={`rounded-2xl bg-white border p-5 transition ${order.status === 'PENDING' ? 'border-amber-200 shadow-sm shadow-amber-50' : 'border-slate-200'}`}>
            <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                        <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${STATUS_COLORS[order.status] || 'bg-slate-100 text-slate-600'}`}>
                            {order.status}
                        </span>
                        <span className="text-xs text-slate-400">{date}</span>
                    </div>
                    <p className="mt-2 font-bold text-slate-900 truncate">{order.email}</p>
                    <div className="mt-1.5 flex items-center gap-3 text-xs text-slate-500">
                        <span>TxID: <span className="font-mono font-semibold text-slate-700">{order.transactionId}</span></span>
                        <span>৳{order.amount}</span>
                        <span className="rounded bg-indigo-50 text-indigo-700 px-1.5 py-0.5 font-bold">
                            {PLAN_LABELS[order.plan || ''] || order.plan || 'Unknown'}
                        </span>
                    </div>
                </div>

                {order.status === 'PENDING' && (
                    <div className="flex gap-2 shrink-0">
                        <button
                            onClick={() => onUpdate(order.id, 'APPROVED')}
                            disabled={updating === order.id}
                            className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-500 disabled:opacity-50 transition-all"
                        >
                            <CheckCircle2 size={13} />
                            {updating === order.id ? '...' : 'Approve'}
                        </button>
                        <button
                            onClick={() => onUpdate(order.id, 'REJECTED')}
                            disabled={updating === order.id}
                            className="flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs font-bold text-red-600 hover:bg-red-100 disabled:opacity-50 transition-all"
                        >
                            <XCircle size={13} />
                            Reject
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
