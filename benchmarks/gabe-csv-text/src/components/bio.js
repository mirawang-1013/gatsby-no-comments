

import React from "react"

const Bio = () => {
  return (
    <div
      style={{
        display: `flex`,
        marginBottom: '5px',
      }}
    >
      <p>
        Written by <strong>Bob</strong> who lives and works in Fan
        Srancisco building useful things.
        {` `}
        <a href={`https://twitter.com/bob`}>
          You should follow him on Twitter
        </a>
      </p>
    </div>
  )
}

export default Bio
