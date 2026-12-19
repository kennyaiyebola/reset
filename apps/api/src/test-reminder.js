import mongoose from 'mongoose'
import { reminderJobKey } from './booking.js'
import { config } from './config.js'
import { runJob } from './jobs.js'
import { Appointment, Job, connect } from './models.js'

const [id,interval]=process.argv.slice(2)
const offset=Number(interval)
if (process.env.NODE_ENV==='production' || !/^mongodb:\/\/(?:127\.0\.0\.1|localhost):27017\/reset(?:\?|$)/.test(config.mongo)) {
  throw new Error('Reminder testing requires the local Reset database in development.')
}
if (!/^[a-f0-9]{24}$/i.test(id || '') || !config.reminderHours.includes(offset)) {
  throw new Error('Usage: npm run test:reminder -- <appointment-id> <configured-hour-offset>')
}
try {
  await connect(config.mongo)
  const appointment=await Appointment.findById(id)
  if (mongoose.connection.name!=='reset' || appointment?.status!=='confirmed' ||
      appointment.start<=new Date() || appointment.contact.email!=='delivered@resend.dev') {
    throw new Error('Choose a future confirmed appointment for delivered@resend.dev.')
  }
  for (const type of ['reminder','reminder-notice']) {
    const key=reminderJobKey(type,appointment.id,appointment.version,offset)
    const job=await Job.findOne({key})
    if (!job) {
      console.log(JSON.stringify({type,offset,state:'not scheduled'}))
      continue
    }
    const dueAt=+appointment.start-offset*3_600_000
    const reminderAt=Math.max(Date.now(),dueAt,+job.nextRun)
    const grace=(offset<=2?0.5:2)*3_600_000
    if (reminderAt>=+appointment.start || reminderAt>dueAt+grace) {
      console.log(JSON.stringify({type,offset,state:'outside delivery window'}))
      continue
    }
    const claimed=await runJob({reminderKey:key,reminderAt})
    const {state,emailStatus,emailProviderId}=await Job.findOne({key})
    console.log(JSON.stringify({type,offset,claimed,state,emailStatus,emailProviderId}))
  }
} finally {
  await mongoose.disconnect()
}
