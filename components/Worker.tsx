"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { socket } from "../lib/socket";

interface WorkerProfile {
   id: string;
   firstname: string;
   lastname: string;
   email: string;
   phone: string;
   isLive: boolean;
   location: {
      static: string;
      realtime?: {
         lat: number;
         lng: number;
      };
   };
   skills: string[];
   rating: number;
}

interface Job {
   id: string;
   title: string;
   description: string;
   clientId: string;
   clientName?: string;
   status: "pending" | "accepted" | "rejected";
   createdAt: Date;
}

export default function Worker() {
   const params = useSearchParams();
   const [workerId, setWorkerId] = useState<string | null>(null);
   const [worker, setWorker] = useState<WorkerProfile | null>(null);
   const [jobs, setJobs] = useState<Job[]>([]);
   const [isLive, setIsLive] = useState(false);
console.log(params.get("workerId"))
   useEffect(() => {
      if (params.get("workerId")) {
         setWorkerId(params.get("workerId"));
         return;
      }

      if (typeof window !== "undefined") {
         const parts = window.location.pathname.split("/");
         const id = parts[parts.length - 1] || "";
         setWorkerId(id);
      }
   }, [params]);

   useEffect(() => {
      if (!workerId) return;

      socket.emit("worker-join", { workerId });
      socket.emit("get-workers");

      const handleJoined = (data: { worker?: WorkerProfile; room: string }) => {
         if (data.worker) {
            setWorker(data.worker);
            setIsLive(data.worker.isLive);
         }
      };

      const handleWorkers = (workerList: WorkerProfile[]) => {
         const found = workerList.find((item) => item.id === workerId);
         if (found) {
            setWorker(found);
            setIsLive(found.isLive);
         }
      };

      const handleNewJobRequest = (jobData: any) => {
         const newJob: Job = {
            id: jobData.requestId || Date.now().toString(),
            title: jobData.jobDetails?.title || "Untitled job",
            description: jobData.jobDetails?.description || "",
            clientId: jobData.clientId || "Unknown Client",
            clientName: jobData.clientName || jobData.clientId || "Unknown Client",
            status: "pending",
            createdAt: new Date(),
         };
         setJobs((prev) => [...prev, newJob]);
      };

      const handleJobAccepted = (payload: any) => {
         setJobs((prev) =>
            prev.map((job) =>
               job.id === payload.requestId
                  ? { ...job, status: payload.accepted ? "accepted" : "rejected" }
                  : job
            )
         );
      };

      socket.on("joined", handleJoined);
      socket.on("workers", handleWorkers);
      socket.on("new-job-request", handleNewJobRequest);
      socket.on("job-accepted", handleJobAccepted);

      return () => {
         socket.off("joined", handleJoined);
         socket.off("workers", handleWorkers);
         socket.off("new-job-request", handleNewJobRequest);
         socket.off("job-accepted", handleJobAccepted);
      };
   }, [workerId]);

   const handleAcceptJob = (jobId: string) => {
      setJobs((prev) =>
         prev.map((job) => (job.id === jobId ? { ...job, status: "accepted" } : job))
      );
      socket.emit("accept-job-request", { requestId: jobId, accepted: true });
   };

   const handleRejectJob = (jobId: string) => {
      setJobs((prev) =>
         prev.map((job) => (job.id === jobId ? { ...job, status: "rejected" } : job))
      );
      socket.emit("accept-job-request", { requestId: jobId, accepted: false });
   };

   const toggleLiveStatus = () => {
      const newStatus = !isLive;
      setIsLive(newStatus);
      if (worker?.id) {
         socket.emit("update-worker-status", { workerId: worker.id, isLive: newStatus });
      }
   };

   return (
     <div className="min-h-screen bg-gray-50 p-6">
         <div className="max-w-7xl mx-auto">
            {/* Header */}
            <div className="mb-8">
               <h1 className="text-3xl font-bold text-gray-900 mb-2">Worker Dashboard</h1>
               <p className="text-gray-600">Manage your profile and job requests</p>
            </div>

            {/* Profile Section */}
            {worker && (
               <div className="bg-white rounded-xl shadow-lg mb-8 overflow-hidden">
                  <div className="bg-linear-to-r from-blue-500 to-blue-600 p-6">
                     <div className="flex items-center justify-between">
                        <div className="text-white">
                           <h2 className="text-2xl font-bold">{worker.firstname} {worker.lastname}</h2>
                           <div className="flex items-center mt-2">
                              <span className="text-yellow-300">★</span>
                              <span className="ml-1">{worker.rating}</span>
                           </div>
                        </div>
                        <div className="flex items-center space-x-4">
                           <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                              isLive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                           }`}>
                              <span className={`w-2 h-2 rounded-full mr-2 ${isLive ? 'bg-green-400' : 'bg-red-400'}`}></span>
                              {isLive ? 'Live' : 'Offline'}
                           </span>
                           <button
                              onClick={toggleLiveStatus}
                              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                                 isLive
                                    ? 'bg-red-500 hover:bg-red-600 text-white'
                                    : 'bg-green-500 hover:bg-green-600 text-white'
                              }`}
                           >
                              {isLive ? 'Go Offline' : 'Go Live'}
                           </button>
                        </div>
                     </div>
                  </div>

                  <div className="p-6">
                     <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        <div className="space-y-4">
                           <div>
                              <h3 className="text-sm font-semibold text-gray-700 mb-2">Contact Information</h3>
                              <div className="space-y-2">
                                 <div className="flex items-center text-gray-600">
                                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                    </svg>
                                    <span className="text-sm">{worker.email}</span>
                                 </div>
                                 <div className="flex items-center text-gray-600">
                                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                    </svg>
                                    <span className="text-sm">{worker.phone}</span>
                                 </div>
                              </div>
                           </div>
                        </div>

                        <div>
                           <h3 className="text-sm font-semibold text-gray-700 mb-2">Location</h3>
                           <div className="flex items-center text-gray-600">
                              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                              </svg>
                              <span className="text-sm">{worker.location.static}</span>
                              {worker.location.realtime && (
                                 <span className="ml-1 text-xs text-green-600">(Real-time)</span>
                              )}
                           </div>
                        </div>

                        <div>
                           <h3 className="text-sm font-semibold text-gray-700 mb-2">Skills</h3>
                           <div className="flex flex-wrap gap-2">
                              {worker.skills.map((skill, index) => (
                                 <span key={index} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                                    {skill}
                                 </span>
                              ))}
                           </div>
                        </div>
                     </div>
                  </div>
               </div>
            )}

            {/* Jobs Table */}
            <div className="bg-white rounded-xl shadow-lg overflow-hidden">
               <div className="px-6 py-4 border-b border-gray-200">
                  <h2 className="text-xl font-semibold text-gray-900">Job Requests</h2>
                  <p className="text-sm text-gray-600 mt-1">Manage incoming job requests from clients</p>
               </div>

               <div className="overflow-x-auto">
                  {jobs.length === 0 ? (
                     <div className="text-center py-12">
                        <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        <h3 className="mt-2 text-sm font-medium text-gray-900">No job requests</h3>
                        <p className="mt-1 text-sm text-gray-500">Job requests will appear here when clients send them.</p>
                     </div>
                  ) : (
                     <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                           <tr>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                 Job Details
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                 Client
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                 Status
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                 Time
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                 Actions
                              </th>
                           </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                           {jobs.map((job) => (
                              <tr key={job.id} className="hover:bg-gray-50">
                                 <td className="px-6 py-4">
                                    <div>
                                       <div className="text-sm font-medium text-gray-900">{job.title}</div>
                                       <div className="text-sm text-gray-500 line-clamp-2">{job.description}</div>
                                    </div>
                                 </td>
                                 <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="text-sm text-gray-900">{job.clientName || job.clientId}</div>
                                 </td>
                                 <td className="px-6 py-4 whitespace-nowrap">
                                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                       job.status === 'accepted'
                                          ? 'bg-green-100 text-green-800'
                                          : job.status === 'rejected'
                                          ? 'bg-red-100 text-red-800'
                                          : 'bg-yellow-100 text-yellow-800'
                                    }`}>
                                       {job.status.charAt(0).toUpperCase() + job.status.slice(1)}
                                    </span>
                                 </td>
                                 <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    {job.createdAt.toLocaleTimeString()}
                                 </td>
                                 <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                    {job.status === 'pending' && (
                                       <div className="flex space-x-2">
                                          <button
                                             onClick={() => handleAcceptJob(job.id)}
                                             className="text-green-600 hover:text-green-900 bg-green-50 hover:bg-green-100 px-3 py-1 rounded-md text-sm font-medium transition-colors"
                                          >
                                             Accept
                                          </button>
                                          <button
                                             onClick={() => handleRejectJob(job.id)}
                                             className="text-red-600 hover:text-red-900 bg-red-50 hover:bg-red-100 px-3 py-1 rounded-md text-sm font-medium transition-colors"
                                          >
                                             Reject
                                          </button>
                                       </div>
                                    )}
                                    {job.status === 'accepted' && (
                                       <span className="text-green-600">Accepted</span>
                                    )}
                                    {job.status === 'rejected' && (
                                       <span className="text-red-600">Rejected</span>
                                    )}
                                 </td>
                              </tr>
                           ))}
                        </tbody>
                     </table>
                  )}
               </div>
            </div>
         </div>
      </div>
   );
}