"use client";
import { useEffect, useState } from "react"
import { socket } from "../lib/socket"

export default function Client() {
    const [workers, setWorkers] = useState<any[]>([])
    const [selectedWorker, setSelectedWorker] = useState<any | null>(null)
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [modalTitle, setModalTitle] = useState("")
    const [modalDescription, setModalDescription] = useState("")

    const sendJobToWorker = () => {
        if (selectedWorker) {
            socket.emit("send-job-request", {
                workerId: selectedWorker.id,
                jobDetails: {
                    title: modalTitle,
                    description: modalDescription,
                },
            })
            setIsModalOpen(false)
            setModalTitle("")
            setModalDescription("")
        }
    }

    const openModal = (worker: any) => {
        setSelectedWorker(worker)
        setIsModalOpen(true)
    }

    const closeModal = () => {
        setIsModalOpen(false)
        setSelectedWorker(null)
        setModalTitle("")
        setModalDescription("")
    }

    useEffect(() => {


        socket.on("workers", (data) => {
            setWorkers(data);
        });

        return () => {
            socket.off("connect");
            socket.off("workers");
        };
    }, []);

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            <h1 className="text-3xl font-bold text-center mb-8 text-gray-800">Client Panel</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {
                    workers.filter(worker => worker.isLive).map((worker) => (
                        <div key={worker.id} className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-shadow duration-300 cursor-pointer overflow-hidden" onClick={() => openModal(worker)}>
                            <div className="bg-linear-to-r from-green-500 to-green-600 p-4 relative">
                                <div className="absolute top-4 right-4">
                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                        <span className="w-2 h-2 bg-green-400 rounded-full mr-1"></span>
                                        Live
                                    </span>
                                </div>
                                <div className="text-white">
                                    <h3 className="text-xl font-bold">{worker.firstname} {worker.lastname}</h3>
                                    <div className="flex items-center mt-1">
                                        <span className="text-yellow-300">★</span>
                                        <span className="ml-1 text-sm">{worker.rating}</span>
                                    </div>
                                </div>
                            </div>
                            <div className="p-6">
                                <div className="space-y-3">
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
                                <div className="mt-4">
                                    <h4 className="text-sm font-semibold text-gray-700 mb-2">Skills</h4>
                                    <div className="flex flex-wrap gap-2">
                                        {worker.skills.map((skill: string, index: number) => (
                                            <span key={index} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                                                {skill}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                                <div className="mt-4 pt-4 border-t border-gray-200">
                                    <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200">
                                        Send Job Request
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))
                }
            </div>

            {workers.filter(worker => worker.isLive).length === 0 && (
                <div className="text-center py-12">
                    <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                    <h3 className="mt-2 text-sm font-medium text-gray-900">No live workers available</h3>
                    <p className="mt-1 text-sm text-gray-500">Check back later for available workers.</p>
                </div>
            )}

            {isModalOpen && (
                <div className="fixed inset-0 flex  items-center justify-center">
                    <div className="p-6 rounded-lg border border-zinc-600 bg-white/40 backdrop-blur-3xl max-w-lg w-full">
                        <h2 className="text-xl mb-4">Send Job Request to {selectedWorker?.firstname} {selectedWorker?.lastname}</h2>
                        <input
                            className="w-full p-2 border border-gray-300 rounded mb-4"
                            placeholder="Job Title"
                            value={modalTitle}
                            onChange={(e) => setModalTitle(e.target.value)}
                        />
                        <textarea
                            className="w-full p-2 border border-gray-300 rounded mb-4"
                            placeholder="Job Description"
                            value={modalDescription}
                            onChange={(e) => setModalDescription(e.target.value)}
                            rows={4}
                        />
                        <div className="flex justify-end space-x-2">
                            <button className="px-4 py-2 bg-gray-300 rounded" onClick={closeModal}>Cancel</button>
                            <button className="px-4 py-2 bg-blue-500 text-white rounded" onClick={sendJobToWorker}>Send Job</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}