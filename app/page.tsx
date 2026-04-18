import Link from "next/link"

export default function Home() {
   return (
      <div>
         <h1>Realtime System</h1>

         <Link href="/worker">Worker Dashboard</Link>
         <br />
         <Link href="/client">Client Panel</Link>
      </div>
   )
}