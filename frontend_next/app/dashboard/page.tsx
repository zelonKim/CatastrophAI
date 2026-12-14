"use client";

import React, { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import Link from "next/link";
import { UserCog, FileText } from "lucide-react";
import { ReportItem } from "@/types/report/ReportItem";
import { ReportStatus } from "@/types/report/ReportStatus";
import { AllUserItem } from "@/types/user/AllUserItem";
import { STATUS_BADGE_STYLE } from "@/constants/STATUS_BADGE_STYLE";
import { UserProfile } from "@/types/user/UserProfile";
import { getMyProfile } from "@/api/user/getMyProfile";
import { useRouter } from "next/navigation";
import { getUserReports } from "@/api/report/getUserReports";
import { getAllUsers } from "@/api/user/getAllUsers";
import { useUpdateReportMutation } from "@/hooks/report/useUpdateReportMutation";
import { useDeleteReportMutation } from "@/hooks/report/useDeleteReportMutation";
import { useDeactivateUserMutation } from "@/hooks/user/useDeactivateUserMutation";

export default function AdminDashboardPage() {
  const router = useRouter();

  const [statusFilter, setStatusFilter] = useState<"ALL" | ReportStatus>("ALL");
  const [searchKeyword, setSearchKeyword] = useState("");
  const [selectedReport, setSelectedReport] = useState<ReportItem | null>(null);
  const [draftStatus, setDraftStatus] = useState<ReportStatus>("PENDING");
  const [userSearchKeyword, setUserSearchKeyword] = useState("");
  const [deactivatedFilter, setDeactivatedFilter] = useState<
    "ALL" | "ACTIVE" | "DEACTIVATED"
  >("ALL");

  useEffect(() => {
    if (selectedReport) {
      setDraftStatus(selectedReport.status);
    }
  }, [selectedReport]);

  ////////////////////////////////////////////////////////////////////////////////////

  const { data: myProfile } = useQuery<UserProfile>({
    queryKey: ["myProfile"],
    queryFn: getMyProfile,
  });

  useEffect(() => {
    if (myProfile && myProfile.role === "USER") {
      router.replace("/");
    }
  }, [myProfile, router]);

  ////////////////////////////////////////////////////////////////////////////////////

  // 전체 신고 목록 조회
  const {
    data: reports = [],
    isPending: isReportsPending,
    isError,
    error,
  } = useQuery<ReportItem[]>({
    queryKey: ["user-reports"],
    queryFn: getUserReports,
  });

  // 신고 상태 및 검색어 필터링
  const filteredReports = reports.filter((report) => {
    const matchesStatus =
      statusFilter === "ALL" ? true : report.status === statusFilter;

    const keyword = searchKeyword.trim().toLowerCase();
    if (!keyword) return matchesStatus;

    const matchesKeyword =
      report.reason.toLowerCase().includes(keyword) ||
      report.detail.toLowerCase().includes(keyword) ||
      (report.target?.nickname?.toLowerCase().includes(keyword) ?? false) ||
      (report.target?.email?.toLowerCase().includes(keyword) ?? false) ||
      (report.reporter?.nickname?.toLowerCase().includes(keyword) ?? false) ||
      (report.reporter?.email?.toLowerCase().includes(keyword) ?? false);

    return matchesStatus && matchesKeyword;
  });

  // 신고 상태별 요약 카운트
  const counts = {
    ALL: reports.length,
    PENDING: reports.filter((r) => r.status === "PENDING").length,
    COMPLETED: reports.filter((r) => r.status === "COMPLETED").length,
    REJECTED: reports.filter((r) => r.status === "REJECTED").length,
  };

  ////////////////////////////////////////////////////////////////////////////////////

  //  전체 사용자 목록 조회
  const {
    data: users = [],
    isPending: isUsersPending,
    isError: isUsersError,
    error: usersError,
  } = useQuery<AllUserItem[]>({
    queryKey: ["all-users"],
    queryFn: getAllUsers,
  });

  // 사용자 상태 및 검색어 필터링
  const filteredUsers = users.filter((user) => {
    const matchesStatus =
      deactivatedFilter === "ALL"
        ? true
        : deactivatedFilter === "DEACTIVATED"
          ? user.deactivated
          : !user.deactivated;

    const keyword = userSearchKeyword.trim().toLowerCase();
    if (!keyword) return matchesStatus;

    const matchesKeyword =
      user.nickname.toLowerCase().includes(keyword) ||
      user.email.toLowerCase().includes(keyword) ||
      user.country.toLowerCase().includes(keyword) ||
      user.provider.toLowerCase().includes(keyword);

    return matchesStatus && matchesKeyword;
  });

  ////////////////////////////////////////////////////////////////////////////////////

  // 신고 상태 수정
  const { mutate: updateReportMutate, isPending: updateReportPending } =
    useUpdateReportMutation((variables) => {
      if (selectedReport?.id === variables.id) {
        setSelectedReport((prev) =>
          prev ? { ...prev, status: variables.status as ReportStatus } : null,
        );
      }
    });

  ////////////////////////////////////////////////////////////////////////////////////

  // 신고 삭제
  const { mutate: deleteReportMutate, isPending: deleteReportPending } =
    useDeleteReportMutation((deletedId) => {
      if (selectedReport?.id === deletedId) {
        setSelectedReport(null);
      }
    });

  const handleDeleteClick = (report: ReportItem) => {
    const confirmed = window.confirm(
      "Are you sure you want to permanently delete the report?\n⚠️ Once deleted, it cannot be recovered.",
    );
    if (!confirmed) return;
    deleteReportMutate(report.id);
  };

  ////////////////////////////////////////////////////////////////////////////////////

  // 사용자 활성 상태 변경
  const { mutate: deactivateUserMutate, isPending: deactivateUserPending } =
    useDeactivateUserMutation();

  const handleToggleDeactivated = (user: AllUserItem) => {
    const nextDeactivated = !user.deactivated;
    const confirmed = window.confirm(
      nextDeactivated
        ? `Are you sure you want to deactivate ${user.nickname} (${user.email})?`
        : `Are you sure you want to activate ${user.nickname} (${user.email})?`,
    );
    if (!confirmed) return;

    deactivateUserMutate({
      userId: user.id,
      deactivated: nextDeactivated,
    });
  };

  ////////////////////////////////////////////////////////////////////////////////////

  return (
    <main className="min-h-screen bg-[#0a0a0a] text-zinc-100 p-6 md:p-8 mb-10">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded border border-yellow-400/30 bg-yellow-400/10 px-2.5 py-0.5 text-[11px] font-semibold tracking-wider text-yellow-400 uppercase mb-2">
              <span className="h-2 w-2 bg-yellow-400 inline-block" />
              Admin Dashboard
            </div>
            <h1 className="mt-2 flex flex-row items-center gap-2 text-2xl font-bold tracking-tight text-white">
              <FileText />
              Submitted Reports
            </h1>
            <p className="text-sm text-zinc-400 mt-1">
              Review submitted user reports and update moderation status
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="inline-flex items-center justify-center rounded-lg  px-4 py-2 text-xs font-semibold text-zinc-200 hover:border-yellow-400/60 hover:text-yellow-300 transition"
            >
              ← Back to Home
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-xl border border-zinc-700 bg-zinc-900/90 p-4">
            <p className="text-xs font-medium text-zinc-400">Total Reports</p>
            <p className="text-2xl font-bold text-white mt-1">{counts.ALL}</p>
          </div>
          <div className="rounded-xl border border-yellow-400/25 bg-zinc-900/90 p-4">
            <p className="text-xs font-medium text-yellow-300">Pending</p>
            <p className="text-2xl font-bold text-yellow-400 mt-1">
              {counts.PENDING}
            </p>
          </div>
          <div className="rounded-xl border border-blue-400/30 bg-zinc-900/90 p-4">
            <p className="text-xs font-medium text-blue-300">Completed</p>
            <p className="text-2xl font-bold text-blue-400 mt-1">
              {counts.COMPLETED}
            </p>
          </div>
          <div className="rounded-xl border border-rose-400/25 bg-zinc-900/90 p-4">
            <p className="text-xs font-medium text-rose-300">Rejected</p>
            <p className="text-2xl font-bold text-rose-400 mt-1">
              {counts.REJECTED}
            </p>
          </div>
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 ">
          <div className="flex flex-wrap gap-2">
            {(["ALL", "PENDING", "COMPLETED", "REJECTED"] as const).map(
              (status) => {
                const active = statusFilter === status;
                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setStatusFilter(status)}
                    className={`rounded-lg px-3 py-2 text-[11px] font-semibold transition ${
                      active
                        ? "bg-yellow-400 text-black"
                        : "cursor-pointer bg-zinc-800 text-zinc-300 hover:bg-zinc-700 hover:text-white"
                    }`}
                  >
                    {status}
                  </button>
                );
              },
            )}
          </div>

          <div className="relative">
            <input
              type="text"
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              placeholder="Search Reports..."
              className="pl-10 w-full md:w-80 rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-yellow-400 focus:outline-none"
            />
            <svg
              className="absolute left-3.5 top-2.5 h-4 w-4 text-zinc-500"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 103.5 10.5a7.5 7.5 0 0013.15 6.15z"
              />
            </svg>
          </div>
        </div>

        {/* Report Table & Detail Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 -mt-2 mb-12">
          <div className="lg:col-span-2 rounded-xl border border-zinc-800 bg-zinc-900/90 overflow-hidden">
            {isReportsPending ? (
              <main className="py-15 flex flex-1 items-center justify-center">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-zinc-800 border-t-yellow-300" />
              </main>
            ) : isError ? (
              <div className="p-10 text-center text-sm text-rose-400">
                {axios.isAxiosError(error) && error.response?.status === 403
                  ? "Access denied: Admin privileges required (403 Forbidden)."
                  : "Failed to load incident reports."}
              </div>
            ) : filteredReports.length === 0 ? (
              <div className="p-10 text-center text-sm text-zinc-400">
                No incident reports match the current filter.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-zinc-800 bg-zinc-950/70 text-xs font-semibold text-zinc-400">
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4">Reason</th>
                      <th className="py-3 px-4">Target</th>
                      <th className="py-3 px-4">Reporter</th>
                      <th className="py-3 px-4">Created At</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/80 text-sm">
                    {filteredReports.map((report) => {
                      const isSelected = selectedReport?.id === report.id;
                      return (
                        <tr
                          key={report.id}
                          onClick={() => setSelectedReport(report)}
                          className={`cursor-pointer transition hover:bg-zinc-800/60 ${
                            isSelected ? "bg-yellow-400/10" : ""
                          }`}
                        >
                          <td className="py-3 px-4 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                                STATUS_BADGE_STYLE[report.status]
                              }`}
                            >
                              {report.status}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <div className="font-medium text-zinc-100 line-clamp-1">
                              {report.reason}
                            </div>
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            {report.target ? (
                              <div>
                                <div className="font-medium text-zinc-200">
                                  {report.target.nickname}
                                </div>
                                <div className="text-xs text-zinc-400">
                                  {report.target.email}
                                </div>
                              </div>
                            ) : (
                              <span className="text-xs text-zinc-500">
                                Deleted / Unassigned
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            {report.reporter ? (
                              <div>
                                <div className="font-medium text-zinc-200">
                                  {report.reporter.nickname}
                                </div>
                                <div className="text-xs text-zinc-400">
                                  {report.reporter.email}
                                </div>
                              </div>
                            ) : (
                              <span className="text-xs text-zinc-500">
                                Deleted / Unassigned
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap text-xs text-zinc-400">
                            {new Date(report.createdAt).toLocaleString("en-US")}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <aside className="rounded-xl border border-zinc-800 bg-zinc-900/90 p-5 h-fit">
            <h2 className="text-base font-bold text-white border-b border-zinc-800 pb-3">
              Report Details
            </h2>

            {!selectedReport ? (
              <p className="text-sm text-zinc-500 py-8 text-center">
                Select a report row to inspect full details.
              </p>
            ) : (
              <div className="space-y-4 mt-4 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-zinc-400">
                    Status
                  </span>
                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                      STATUS_BADGE_STYLE[selectedReport.status]
                    }`}
                  >
                    {selectedReport.status}
                  </span>
                </div>

                <div>
                  <span className="text-xs font-semibold text-zinc-400 block mb-1">
                    Reason
                  </span>
                  <p className="font-medium text-white">
                    {selectedReport.reason}
                  </p>
                </div>

                <div>
                  <span className="text-xs font-semibold text-zinc-400 block mb-1">
                    Details
                  </span>
                  <p className="whitespace-pre-wrap text-zinc-200">
                    {selectedReport.detail}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-3 pt-2 border-t border-zinc-800">
                  <div className="mt-2">
                    <span className="text-xs font-semibold text-zinc-400 block">
                      Target User
                    </span>
                    <span className="text-zinc-200">
                      {selectedReport.target
                        ? `${selectedReport.target.nickname} (${selectedReport.target.email})`
                        : "N/A"}
                    </span>
                  </div>
                  <div>
                    <span className="text-xs font-semibold text-zinc-400 block">
                      Reporter
                    </span>
                    <span className="text-zinc-200">
                      {selectedReport.reporter
                        ? `${selectedReport.reporter.nickname} (${selectedReport.reporter.email})`
                        : "N/A"}
                    </span>
                  </div>
                  <div>
                    <span className="text-xs font-semibold text-zinc-400 block">
                      Submitted At
                    </span>
                    <span className="text-zinc-300">
                      {new Date(selectedReport.createdAt).toLocaleString(
                        "en-US",
                      )}
                    </span>
                  </div>
                </div>

                <div className="pt-3 border-t border-zinc-800 flex items-center gap-2">
                  <select
                    aria-label="Select report status"
                    value={draftStatus}
                    disabled={updateReportPending}
                    onChange={(e) =>
                      setDraftStatus(e.target.value as ReportStatus)
                    }
                    className="flex-1 rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-xs font-medium text-zinc-100 focus:border-yellow-400 focus:outline-none"
                  >
                    <option value="PENDING">PENDING</option>
                    <option value="COMPLETED">COMPLETED</option>
                    <option value="REJECTED">REJECTED</option>
                  </select>

                  <button
                    type="button"
                    disabled={
                      updateReportPending ||
                      draftStatus === selectedReport.status
                    }
                    onClick={() =>
                      updateReportMutate({
                        id: selectedReport.id,
                        status: draftStatus,
                      })
                    }
                    className="cursor-pointer rounded-lg bg-yellow-400 px-3.5 py-2 text-xs font-semibold text-black hover:bg-yellow-300 disabled:opacity-40 disabled:cursor-not-allowed transition"
                  >
                    {updateReportPending ? "Confirming..." : "Confirm"}
                  </button>

                  <button
                    type="button"
                    disabled={deleteReportPending}
                    onClick={() => handleDeleteClick(selectedReport)}
                    className="cursor-pointer rounded-lg  px-3.5 py-2 text-xs font-semibold bg-rose-500/90 text-white hover:bg-rose-600/90 disabled:opacity-50 transition"
                  >
                    Delete
                  </button>
                </div>
              </div>
            )}
          </aside>
        </div>

        <section className="pt-8 border-t border-zinc-800 space-y-5">
          <div className="flex flex-col gap-4">
            <div>
              <h2 className="flex flex-row gap-2 text-2xl font-bold tracking-tight text-white">
                <UserCog />
                Users Management
              </h2>
              <p className="text-sm text-zinc-400 mt-0.5">
                View registered users and toggle account activation status.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row sm:justify-between gap-2.5">
              <div className="flex gap-2">
                {(["ALL", "ACTIVE", "DEACTIVATED"] as const).map((tab) => {
                  const active = deactivatedFilter === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setDeactivatedFilter(tab)}
                      className={`cursor-pointer rounded-lg px-3 py-2 text-[11px] font-semibold transition ${
                        active
                          ? "bg-yellow-400 text-black"
                          : "bg-zinc-800 text-zinc-300 hover:bg-zinc-700 hover:text-white"
                      }`}
                    >
                      {tab}
                    </button>
                  );
                })}
              </div>

              <div className="relative">
                <input
                  type="text"
                  value={userSearchKeyword}
                  onChange={(e) => setUserSearchKeyword(e.target.value)}
                  placeholder="Search Users..."
                  className="pl-10 w-full sm:w-64 rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-1.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-yellow-400 focus:outline-none"
                />
                <svg
                  className="absolute left-3.5 top-2.5 h-4 w-4 text-zinc-500"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 103.5 10.5a7.5 7.5 0 0013.15 6.15z"
                  />
                </svg>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-zinc-800 bg-zinc-900/90 overflow-hidden">
            {isUsersPending ? (
              <main className="py-15 flex flex-1 items-center justify-center">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-zinc-800 border-t-yellow-300" />
              </main>
            ) : isUsersError ? (
              <div className="p-10 text-center text-sm text-rose-400">
                {axios.isAxiosError(usersError) &&
                usersError.response?.status === 403
                  ? "Access denied: Admin privileges required (403 Forbidden)."
                  : "Failed to load users."}
              </div>
            ) : filteredUsers.length === 0 ? (
              <div className="p-10 text-center text-sm text-zinc-400">
                No users match the current filter.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b text-center border-zinc-800 bg-zinc-950/70 text-xs font-semibold text-zinc-400">
                      <th className="py-3 px-4">Nickname</th>
                      <th className="py-3 px-4">Email</th>
                      <th className="py-3 px-6 ">Role</th>
                      <th className="py-3 px-4">Country </th>
                      <th className="py-3 px-4">Account Status</th>
                      <th className="py-3 px-4">Joined At</th>
                      <th className="py-3 px-4 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/80 text-sm text-center">
                    {filteredUsers.map((user) => (
                      <tr
                        key={user.id}
                        className="transition hover:bg-zinc-800/40"
                      >
                        <td className="py-3 px-4 whitespace-nowrap">
                          <div className="font-medium text-zinc-100">
                            {user.nickname}
                          </div>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <div className="text-xs text-zinc-300">
                            {user.email}
                          </div>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          {user.role === "ADMIN" ? (
                            <span className="inline-flex items-center rounded border border-yellow-400 bg-yellow-400/10 px-2 py-0.5 text-xs font-semibold text-yellow-300">
                              {user.role}
                            </span>
                          ) : (
                            <span className="inline-flex items-center rounded border border-zinc-700 bg-zinc-800 px-2 py-0.5 text-xs font-semibold text-zinc-200">
                              {user.role}
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap text-xs text-zinc-300 text-center">
                          {user.country}
                        </td>
                        <td className="py-3 px-2 whitespace-nowrap ">
                          {user.deactivated ? (
                            <span className="inline-flex items-center rounded-full border border-rose-500/40 bg-rose-500/15 px-2.5 py-0.5 text-xs font-semibold text-rose-300">
                              DEACTIVATED
                            </span>
                          ) : (
                            <span className="inline-flex items-center rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
                              ACTIVATED
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap text-xs text-zinc-400">
                          {new Date(user.createdAt).toLocaleDateString("en-US")}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap text-center">
                          {user.role !== "ADMIN" && (
                            <button
                              type="button"
                              disabled={deactivateUserPending}
                              onClick={() => handleToggleDeactivated(user)}
                              className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition disabled:opacity-40 disabled:cursor-not-allowed ${
                                user.deactivated
                                  ? "bg-green-400 text-black hover:bg-green-500"
                                  : " bg-rose-500/90 text-white hover:bg-rose-600/90"
                              }`}
                            >
                              {user.deactivated ? "Activate" : "Deactivate"}
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
