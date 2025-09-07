import React, { useState, useEffect } from "react"
import { markRecord } from "../../gatsby-script-records"
import { trim } from "../utils/trim"


export function ScriptMarkRecords(props) {
  const { check, count } = props

  const [records, setRecords] = useState([])

  
  useEffect(() => {
    const interval = setInterval(() => {
      const markRecords = performance.getEntriesByType(`mark`)

      const scriptRecords = markRecords.filter(check)

      if (scriptRecords.length === count || performance.now() > 10000) {
        setRecords(scriptRecords)
        clearInterval(interval)
      }
    }, 100)
  }, [])

  return (
    <table id="script-mark-records">
      <thead>
        <tr>
          <th>Type</th>
          <th>Strategy</th>
          <th>Success</th>
          <th>Execute start (ms)</th>
        </tr>
      </thead>
      <tbody>
        {records
          .sort((a, b) => a.detail.executeStart - b.detail.executeStart)
          .map(record => {
            const { strategy, type, executeStart } = record.detail
            const key = `${strategy}-${type}`
            
            const success = `${typeof window[key] === `boolean`}`
            return (
              <tr id={key} key={key}>
                <td id="type">{type}</td>
                <td id="strategy">{strategy}</td>
                <td id="success">{success}</td>
                <td id={markRecord.executeStart}>{trim(executeStart)}</td>
              </tr>
            )
          })}
      </tbody>
    </table>
  )
}
