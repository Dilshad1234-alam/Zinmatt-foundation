import React from 'react';
import {
  Users,
  TrendingUp,
  Heart,
  Mail,
  IndianRupee,
  Eye,
  CheckCircle2,
  CornerDownLeft,
} from 'lucide-react';

export default function DashboardOverviewTab({
  stats = {},
  donations = [],
  setActiveNav,
  filteredRecords = [],
  activeFilter = 'all',
  setActiveFilter,
  setSelectedRecord,
  toggleRecordStatus,
}) {
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();
  const currentMonthLabel = now.toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
  });

  const paidDonations = Array.isArray(donations)
    ? donations.filter((d) => {
        const st = String(d?.status || '').toLowerCase();
        return st === 'paid' || st === 'verified';
      })
    : [];

  const totalDonationsAmount = paidDonations.reduce(
    (sum, d) => sum + Number(d?.amount || 0),
    0
  );

  const currentMonthDonationsAmount = paidDonations.reduce((sum, d) => {
    if (!d?.createdAt) return sum;
    const dt = new Date(d.createdAt);
    if (dt.getMonth() === currentMonth && dt.getFullYear() === currentYear) {
      return sum + Number(d?.amount || 0);
    }
    return sum;
  }, 0);
  return (
    <>
      {/* 1. 4-Column KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-6 w-full">
        {/* KPI 1: Volunteers */}
        <div className="bg-[#FFFFFF] rounded-2xl border border-[#EEEEEE] p-5 sm:p-6 shadow-[0_2px_10px_rgba(0,0,0,0.03)] hover:-translate-y-1 transition-all duration-300">
          <div className="flex items-center justify-between">
            <span className="text-xs sm:text-sm font-medium text-[#666666]">
              Volunteers
            </span>
            <div className="w-10 h-10 rounded-full bg-gradient-to-r from-[#FB7336] to-[#FCC241] flex items-center justify-center text-[#242424] shadow-sm">
              <Users className="w-5 h-5 stroke-[2.2]" />
            </div>
          </div>
          <div className="mt-3">
            <span className="font-['Arial',_Helvetica,_sans-serif] font-black text-2xl sm:text-3xl text-[#242424]">
              {(stats.volunteers ?? 0).toLocaleString('en-IN')}
            </span>
          </div>
          <div className="mt-2.5">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FFF0E8] text-[#FB7336] text-[11px] font-semibold">
              <TrendingUp className="w-3 h-3" />
              <span>+{stats.recentVolunteers ?? 0} this week</span>
            </span>
          </div>
        </div>

        {/* KPI 2: Core Causes */}
        <div className="bg-[#FFFFFF] rounded-2xl border border-[#EEEEEE] p-5 sm:p-6 shadow-[0_2px_10px_rgba(0,0,0,0.03)] hover:-translate-y-1 transition-all duration-300">
          <div className="flex items-center justify-between">
            <span className="text-xs sm:text-sm font-medium text-[#666666]">
              Core Causes
            </span>
            <div className="w-10 h-10 rounded-full bg-gradient-to-r from-[#FB7336] to-[#FCC241] flex items-center justify-center text-[#242424] shadow-sm">
              <Heart className="w-5 h-5 stroke-[2.2]" />
            </div>
          </div>
          <div className="mt-3">
            <span className="font-['Arial',_Helvetica,_sans-serif] font-black text-2xl sm:text-3xl text-[#242424]">
              {stats.coreCauses ?? 0}
            </span>
          </div>
          <div className="mt-2.5">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#E8F8EE] text-[#1B8044] text-[11px] font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-[#1B8044]" />
              <span>{(stats.coreCauses ?? 0) > 0 ? 'All Active' : 'None Added'}</span>
            </span>
          </div>
        </div>

        {/* KPI 3: Enquiries */}
        <div className="bg-[#FFFFFF] rounded-2xl border border-[#EEEEEE] p-5 sm:p-6 shadow-[0_2px_10px_rgba(0,0,0,0.03)] hover:-translate-y-1 transition-all duration-300">
          <div className="flex items-center justify-between">
            <span className="text-xs sm:text-sm font-medium text-[#666666]">
              Enquiries
            </span>
            <div className="w-10 h-10 rounded-full bg-gradient-to-r from-[#FB7336] to-[#FCC241] flex items-center justify-center text-[#242424] shadow-sm">
              <Mail className="w-5 h-5 stroke-[2.2]" />
            </div>
          </div>
          <div className="mt-3">
            <span className="font-['Arial',_Helvetica,_sans-serif] font-black text-2xl sm:text-3xl text-[#242424]">
              {stats.enquiries ?? 0}
            </span>
          </div>
          <div className="mt-2.5">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FEF6E7] text-[#D97706] text-[11px] font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-[#D97706]" />
              <span>{stats.unreadEnquiries ?? 0} Unread</span>
            </span>
          </div>
        </div>

        {/* KPI 4: Total Donations */}
        <div
          role="button"
          tabIndex={0}
          onClick={() => setActiveNav?.('donations')}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setActiveNav?.('donations');
            }
          }}
          className="bg-[#FFFFFF] rounded-2xl border border-[#EEEEEE] p-5 sm:p-6 shadow-[0_2px_10px_rgba(0,0,0,0.03)] hover:-translate-y-1 transition-all duration-300 cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs sm:text-sm font-medium text-[#666666]">
              Total Donations
            </span>
            <div className="w-10 h-10 rounded-full bg-gradient-to-r from-[#FB7336] to-[#FCC241] flex items-center justify-center text-[#242424] shadow-sm">
              <IndianRupee className="w-5 h-5 stroke-[2.2]" />
            </div>
          </div>
          <div className="mt-3">
            <span className="font-['Arial',_Helvetica,_sans-serif] font-black text-2xl sm:text-3xl text-[#242424]">
              ₹{totalDonationsAmount.toLocaleString('en-IN')}
            </span>
          </div>
          <div className="mt-2.5">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FFF0E8] text-[#FB7336] text-[11px] font-semibold">
              <TrendingUp className="w-3 h-3" />
              <span>
                {currentMonthLabel}: ₹{currentMonthDonationsAmount.toLocaleString('en-IN')}
              </span>
            </span>
          </div>
        </div>
      </div>

      {/* 2. Recent Volunteers & Enquiries Table */}
      <div className="w-full bg-[#FFFFFF] rounded-2xl border border-[#EEEEEE] p-6 shadow-[0_2px_10px_rgba(0,0,0,0.03)]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#EEEEEE]">
            <div>
              <h2 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-lg text-[#242424]">
                Recent Volunteers & Enquiries
              </h2>
              <p className="text-xs text-[#666666] mt-0.5">
                Review latest incoming community applications & questions
              </p>
            </div>

            {/* Filter Pills */}
            <div className="inline-flex items-center p-1 rounded-xl bg-[#F5F5F5] border border-[#EEEEEE] self-start sm:self-auto">
              {['all', 'volunteers', 'enquiries'].map((f) => (
                <button
                  key={f}
                  onClick={() => setActiveFilter(f)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize transition-all cursor-pointer ${
                    activeFilter === f
                      ? 'bg-[#242424] text-white shadow-sm'
                      : 'text-[#666666] hover:text-[#242424]'
                  }`}
                >
                  {f === 'all' ? 'All' : f}
                </button>
              ))}
            </div>
          </div>

          {/* Responsive Table */}
          <div className="overflow-x-auto mt-4">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="text-[#888888] font-semibold uppercase tracking-wider text-[11px] border-b border-[#F5F5F5]">
                  <th className="pb-3 pr-4">Applicant / Sender</th>
                  <th className="pb-3 px-4">Initiative</th>
                  <th className="pb-3 px-4">Type</th>
                  <th className="pb-3 px-4">Status</th>
                  <th className="pb-3 pl-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F5F5F5]">
                {filteredRecords.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="py-8 text-center text-gray-400">
                      No records found matching current filter.
                    </td>
                  </tr>
                ) : (
                  filteredRecords.slice(0, 6).map((item) => (
                    <tr
                      key={item.id}
                      className="hover:bg-[#FFFDFB] transition-colors group"
                    >
                      {/* Applicant */}
                      <td className="py-3.5 pr-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-[#FFF0E8] text-[#FB7336] font-bold text-xs flex items-center justify-center flex-shrink-0">
                            {item.initials}
                          </div>
                          <div className="min-w-0">
                            <div className="font-semibold text-sm text-[#242424] truncate">
                              {item.name}
                            </div>
                            <div className="text-[11px] text-[#888888] truncate font-mono">
                              {item.email}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Initiative Badge */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className="inline-block px-2.5 py-1 rounded-full bg-[#FFF0E8] text-[#FB7336] text-[11px] font-medium border border-[#FB7336]/15">
                          {item.initiative}
                        </span>
                      </td>

                      {/* Type */}
                      <td className="py-3.5 px-4 text-[#666666] font-medium whitespace-nowrap">
                        {item.type}
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {item.status === 'Approved' || item.status === 'Resolved' ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#E8F8EE] text-[#1B8044] text-[11px] font-semibold">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#1B8044]" />
                            <span>{item.status}</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FEF6E7] text-[#D97706] text-[11px] font-semibold">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#D97706]" />
                            <span>{item.status}</span>
                          </span>
                        )}
                      </td>

                      {/* Action Buttons */}
                      <td className="py-3.5 pl-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelectedRecord(item)}
                            title="View Record Details"
                            className="p-1.5 rounded-lg text-[#666666] hover:text-[#242424] hover:bg-[#F5F5F5] transition-colors cursor-pointer"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          <button
                            type="button"
                            onClick={() => toggleRecordStatus(item)}
                            title={
                              item.type === 'Volunteer'
                                ? 'Toggle Approval'
                                : 'Acknowledge / Reply'
                            }
                            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                              item.status === 'Approved'
                                ? 'text-[#1B8044] hover:bg-[#E8F8EE]'
                                : 'text-[#D97706] hover:bg-[#FEF6E7]'
                            }`}
                          >
                            {item.type === 'Volunteer' ? (
                              <CheckCircle2 className="w-4 h-4" />
                            ) : (
                              <CornerDownLeft className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
    </>
  );
}
