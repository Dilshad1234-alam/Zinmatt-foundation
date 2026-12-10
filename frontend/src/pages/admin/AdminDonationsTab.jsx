import React, { useState, useMemo } from 'react';
import { Check, Trash2, AlertCircle, Download, Calendar, IndianRupee } from 'lucide-react';

const getMonthKey = (dateInput) => {
  if (!dateInput) return '';
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return '';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
};

const formatMonthLabel = (monthKey) => {
  if (!monthKey) return '';
  const [y, m] = monthKey.split('-');
  const d = new Date(Number(y), Number(m) - 1, 1);
  return d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
};

const csvEscape = (value) => {
  const str = String(value ?? '').replace(/\r?\n/g, ' ');
  return /[",]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
};

export default function AdminDonationsTab({
  donationFilter = 'all',
  setDonationFilter,
  donations = [],
  filteredDonations = [],
  toggleDonationStatus,
  handleDeleteDonation,
}) {
  const [selectedMonth, setSelectedMonth] = useState('all');

  // Dynamically populate Month-Year options from donation dates (newest first)
  const monthOptions = useMemo(() => {
    const source = Array.isArray(donations) && donations.length > 0 ? donations : filteredDonations;
    const keys = new Set();
    source.forEach((don) => {
      const key = getMonthKey(don?.createdAt);
      if (key) keys.add(key);
    });
    return Array.from(keys)
      .sort((a, b) => b.localeCompare(a))
      .map((key) => ({ key, label: formatMonthLabel(key) }));
  }, [donations, filteredDonations]);

  const displayedDonations = useMemo(() => {
    if (selectedMonth === 'all') return filteredDonations;
    return filteredDonations.filter((don) => getMonthKey(don?.createdAt) === selectedMonth);
  }, [filteredDonations, selectedMonth]);

  // Count Paid/Verified amounts when viewing All, or exact sum of selected status tab
  const totalCalculatedAmount = useMemo(() => {
    return displayedDonations.reduce((sum, don) => {
      const st = String(don?.status || 'pending').toLowerCase();
      if (donationFilter === 'all' && st !== 'paid' && st !== 'verified') {
        return sum;
      }
      return sum + Number(don?.amount || 0);
    }, 0);
  }, [displayedDonations, donationFilter]);

  const handleDownloadCsv = () => {
    const headers = [
      'Reference ID',
      'Razorpay Payment ID',
      'Date',
      'Month',
      'Donor Name',
      'Email',
      'Phone',
      'City',
      'Cause',
      'Cadence',
      'Amount (INR)',
      'Status',
    ];

    const rows = displayedDonations.map((don) => {
      const created = don?.createdAt ? new Date(don.createdAt) : null;
      const dateStr =
        created && !Number.isNaN(created.getTime())
          ? created.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
          : '';
      const monthStr = created ? formatMonthLabel(getMonthKey(created)) : '';

      return [
        don.referenceId || don.razorpayOrderId || '',
        don.razorpayPaymentId || '',
        dateStr,
        monthStr,
        don.donorName || don.fullName || '',
        don.email || '',
        don.phone || '',
        don.city || '',
        don.cause || 'General Fund',
        don.cadence || don.frequency || 'one-time',
        Number(don.amount || 0),
        don.status || 'pending',
      ]
        .map(csvEscape)
        .join(',');
    });

    const csvContent = '\uFEFF' + [headers.map(csvEscape).join(','), ...rows].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const today = new Date().toISOString().slice(0, 10);
    const link = document.createElement('a');
    link.href = url;
    link.download = `zinmatt-donations-${today}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-[#FFFFFF] rounded-2xl border border-[#EEEEEE] p-6 shadow-sm space-y-5">
      {/* Header Row + Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#EEEEEE]">
        <div>
          <h2 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-xl text-[#242424]">
            Donations &amp; Razorpay Payments
          </h2>
          <p className="text-xs text-[#666666] mt-1">
            Review verified Razorpay transactions and supporter contributions from MongoDB
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Status Filter Pills */}
          <div className="inline-flex items-center p-1 rounded-xl bg-[#F5F5F5] border border-[#EEEEEE] flex-wrap gap-1">
            {['all', 'paid', 'verified', 'pending', 'failed'].map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setDonationFilter(f)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize transition-all cursor-pointer ${
                  donationFilter === f
                    ? 'bg-[#242424] text-white shadow-sm'
                    : 'text-[#666666] hover:text-[#242424]'
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          {/* Month Filter Dropdown */}
          <div className="relative inline-flex items-center">
            <Calendar className="w-3.5 h-3.5 text-[#FB7336] absolute left-3 pointer-events-none" />
            <select
              aria-label="Filter donations by month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="pl-8 pr-3 py-1.5 rounded-xl border border-[#EEEEEE] bg-[#FFF9F5] text-xs font-semibold text-[#242424] focus:outline-none focus:border-[#FB7336] cursor-pointer"
            >
              <option value="all">All Months</option>
              {monthOptions.map((m) => (
                <option key={m.key} value={m.key}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          {/* Download CSV Button */}
          <button
            type="button"
            onClick={handleDownloadCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#242424] hover:bg-[#FB7336] text-white text-xs font-bold shadow-sm transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download CSV</span>
          </button>
        </div>
      </div>

      {/* Live Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="flex items-center justify-between px-4 py-3 rounded-xl bg-[#FFF9F5] border border-[#FFEAD0]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#FB7336]/15 text-[#FB7336] flex items-center justify-center">
              <IndianRupee className="w-4 h-4" />
            </div>
            <div>
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#666666]">
                {donationFilter === 'all'
                  ? 'Total Verified / Paid Amount'
                  : `Total (${donationFilter}) Amount`}
              </span>
              <span className="text-[11px] text-[#888888]">
                {selectedMonth === 'all' ? 'All Months' : formatMonthLabel(selectedMonth)}
              </span>
            </div>
          </div>
          <span className="font-['Arial',_Helvetica,_sans-serif] text-xl sm:text-2xl font-black text-[#FB7336]">
            ₹{totalCalculatedAmount.toLocaleString('en-IN')}
          </span>
        </div>

        <div className="flex items-center justify-between px-4 py-3 rounded-xl bg-[#FAFAFA] border border-[#EEEEEE]">
          <div>
            <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#666666]">
              Total Transactions
            </span>
            <span className="text-[11px] text-[#888888]">Matching active filters</span>
          </div>
          <span className="font-['Arial',_Helvetica,_sans-serif] text-xl sm:text-2xl font-black text-[#242424]">
            {displayedDonations.length}
          </span>
        </div>
      </div>

      {/* Responsive Donations Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs min-w-[760px]">
          <thead>
            <tr className="text-[#888888] font-semibold uppercase tracking-wider text-[11px] border-b border-[#F5F5F5]">
              <th className="pb-3 pr-4">Donor Particulars</th>
              <th className="pb-3 px-4">Razorpay Payment / Ref</th>
              <th className="pb-3 px-4">Cause &amp; Cadence</th>
              <th className="pb-3 px-4">Amount</th>
              <th className="pb-3 px-4">Date</th>
              <th className="pb-3 px-4">Status</th>
              <th className="pb-3 pl-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F5F5F5]">
            {displayedDonations.length === 0 ? (
              <tr>
                <td colSpan="7" className="py-8 text-center text-gray-400">
                  No donation records found.
                </td>
              </tr>
            ) : (
              displayedDonations.map((don) => {
                const st = String(don.status || 'pending').toLowerCase();
                const isPaid = st === 'paid' || st === 'verified';
                const isFailed = st === 'failed' || st === 'cancelled';

                return (
                  <tr key={don._id} className="hover:bg-[#FFFDFB] transition-colors">
                    <td className="py-3.5 pr-4">
                      <div className="font-semibold text-sm text-[#242424]">
                        {don.donorName || don.fullName}
                      </div>
                      <div className="text-[11px] text-[#888888] font-mono">
                        {don.email} • {don.phone}
                      </div>
                      {don.city && (
                        <div className="text-[11px] text-[#666666]">{don.city}</div>
                      )}
                    </td>

                    <td className="py-3.5 px-4">
                      {don.razorpayPaymentId ? (
                        <div className="font-mono font-bold text-xs text-emerald-700">
                          {don.razorpayPaymentId}
                        </div>
                      ) : null}
                      <div className="font-mono text-[11px] text-[#FB7336]">
                        {don.referenceId || don.razorpayOrderId || '—'}
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-medium text-[#242424]">{don.cause}</div>
                      <span className="text-[10px] uppercase font-bold text-gray-500">
                        {don.cadence || don.frequency || 'one-time'}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 font-bold text-sm text-[#242424]">
                      ₹{Number(don.amount || 0).toLocaleString('en-IN')}
                    </td>

                    <td className="py-3.5 px-4 text-[#666666] whitespace-nowrap text-[11px]">
                      {don.createdAt
                        ? new Date(don.createdAt).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })
                        : '—'}
                    </td>

                    <td className="py-3.5 px-4">
                      {isPaid ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#E8F8EE] text-[#1B8044] text-[11px] font-semibold">
                          <Check className="w-3 h-3 text-[#1B8044]" />
                          <span>{st === 'paid' ? 'Paid' : 'Verified'}</span>
                        </span>
                      ) : isFailed ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-red-50 text-red-600 text-[11px] font-semibold">
                          <AlertCircle className="w-3 h-3 text-red-500" />
                          <span>{st === 'failed' ? 'Failed' : 'Cancelled'}</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FEF6E7] text-[#D97706] text-[11px] font-semibold">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#D97706]" />
                          <span>Pending</span>
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 pl-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => toggleDonationStatus(don)}
                          title="Toggle Verification"
                          className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                            isPaid
                              ? 'bg-amber-50 text-amber-700 hover:bg-amber-100'
                              : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                          }`}
                        >
                          {isPaid ? 'Mark Pending' : 'Mark Paid'}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleDeleteDonation(
                              don._id,
                              don.donorName || don.fullName || don.referenceId || 'this donation record'
                            )
                          }
                          title="Delete Record"
                          className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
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
  );
}
