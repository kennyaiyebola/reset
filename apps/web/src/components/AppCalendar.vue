<script setup>
import { computed,nextTick,ref,useId } from 'vue'
import AppButton from './AppButton.vue'
import AppModal from './AppModal.vue'
import { lagosDate } from '../api.js'

const props=defineProps({label:{type:String,required:true},min:String,max:String,required:Boolean,disabled:Boolean})
const value=defineModel({type:String,required:true})
const open=ref(false),month=ref(''),focused=ref(''),error=ref('')
const dialog=ref(null),trigger=ref(null),grid=ref(null)
const labelId=useId(),valueId=useId(),errorId=useId()
const dayMs=86_400_000
const parseDate=(key)=>new Date(key+'T00:00:00Z')
const dateKey=(date)=>date.toISOString().slice(0,10)
const shiftDay=(key,days)=>dateKey(new Date(+parseDate(key)+days*dayMs))
const firstDay=(key)=>key.slice(0,7)+'-01'
const monthDate=(key,offset)=>{
  const date=parseDate(firstDay(key))
  date.setUTCMonth(date.getUTCMonth()+offset)
  return dateKey(date)
}
const format=(options)=>new Intl.DateTimeFormat('en-NG',{...options,timeZone:'UTC'})
const shortDate=format({dateStyle:'medium'})
const fullDate=format({dateStyle:'full'})
const monthName=format({month:'long',year:'numeric'})
const today=computed(()=>lagosDate())
const canChoose=(day)=>(!props.min || day>=props.min) && (!props.max || day<=props.max)
const clamp=(day)=>props.min && day<props.min?props.min:props.max && day>props.max?props.max:day
const canMove=(offset)=>{
  const next=monthDate(month.value,offset)
  return (!props.min || next>=firstDay(props.min)) && (!props.max || next<=firstDay(props.max))
}
const weekdays=['Mon','Tue','Wed','Thu','Fri','Sat','Sun']
const days=computed(()=>{
  const start=shiftDay(month.value,-((parseDate(month.value).getUTCDay()+6)%7))
  return Array.from({length:42},(_,index)=>shiftDay(start,index))
})
const displayMonth=computed(()=>month.value?monthName.format(parseDate(month.value)):'')

function setFocus(day,focus=true) {
  focused.value=clamp(day)
  month.value=firstDay(focused.value)
  if (focus) nextTick(()=>grid.value?.querySelector('[tabindex="0"]')?.focus())
}
function show() {
  setFocus(value.value || today.value,false)
  open.value=true
  nextTick(()=>grid.value?.querySelector('[tabindex="0"]')?.focus())
}
function close() {
  dialog.value?.close()
  open.value=false
  nextTick(()=>trigger.value?.focus())
}
function choose(day) {
  value.value=day
  error.value=''
  close()
}
function moveMonth(offset) {
  if (canMove(offset)) setFocus(monthDate(month.value,offset),false)
}
function moveFocus(event) {
  const offsets={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}
  if (Object.hasOwn(offsets,event.key)) {
    event.preventDefault()
    setFocus(shiftDay(focused.value,offsets[event.key]))
  } else if (event.key==='PageUp' || event.key==='PageDown') {
    event.preventDefault()
    const offset=(event.key==='PageUp'?-1:1)*(event.shiftKey?12:1)
    if (canMove(offset)) setFocus(monthDate(month.value,offset))
  }
}
function invalid(event) {
  error.value=event.target.validity.valueMissing?'Choose a date.':'Choose a date within the allowed range.'
  trigger.value?.focus()
}
</script>

<template>
  <div class="calendar-field">
    <span :id="labelId">{{label}}</span>
    <input
      class="sr-only"
      type="date"
      aria-hidden="true"
      tabindex="-1"
      :value="value"
      :min="min"
      :max="max"
      :required="required"
      :disabled="disabled"
      @invalid.prevent="invalid"
    >
    <button ref="trigger" class="calendar-trigger" type="button" aria-haspopup="dialog" :aria-labelledby="labelId+' '+valueId" :aria-describedby="error?errorId:undefined" :disabled="disabled" @click="show">
      <span :id="valueId">{{value?shortDate.format(parseDate(value)):'Choose date'}}</span>
      <span class="calendar-icon" aria-hidden="true"></span>
    </button>
    <p v-if="error" :id="errorId" class="error" role="alert">{{error}}</p>
    <Teleport to="body">
      <AppModal v-if="open" ref="dialog" class="calendar-dialog" :title="label" @request-close="close">
        <div class="calendar-picker">
          <div class="calendar-month">
            <button type="button" aria-label="Previous month" :disabled="!canMove(-1)" @click="moveMonth(-1)">‹</button>
            <p aria-live="polite">{{displayMonth}}</p>
            <button type="button" aria-label="Next month" :disabled="!canMove(1)" @click="moveMonth(1)">›</button>
          </div>
          <div ref="grid" class="calendar-grid" role="group" aria-label="Days" @keydown="moveFocus">
            <span v-for="weekday in weekdays" :key="weekday" class="calendar-weekday" aria-hidden="true">{{weekday}}</span>
            <button
              v-for="day in days"
              :key="day"
              type="button"
              :class="{'calendar-outside':firstDay(day)!==month}"
              :aria-label="fullDate.format(parseDate(day))"
              :aria-pressed="day===value"
              :aria-current="day===today?'date':undefined"
              :tabindex="day===focused?0:-1"
              :disabled="!canChoose(day)"
              @focus="focused=day"
              @click="choose(day)"
            >{{Number(day.slice(-2))}}</button>
          </div>
        </div>
        <template #actions>
          <AppButton v-if="!required && value" variant="text" @click="choose('')">Clear date</AppButton>
          <AppButton small @click="close">Done</AppButton>
        </template>
      </AppModal>
    </Teleport>
  </div>
</template>
