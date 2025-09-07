import * as React from "react"
import { connect } from "react-redux"
import store from "../redux/store"

const ReduxButton = ({ isLoaded, dummyData }) => {
  
  
  
  
  return (
    <>
      <button
        className="button"
        style={
          isLoaded
            ? { backgroundColor: "#006ac1", color: "white" }
            : { backgroundColor: "#bc027f", color: "white" }
        }
        onClick={() => {
          
          import(
             "../redux/reducers/dummy.js"
          ).then(({ loadData }) => {
            
            store.dispatch(loadData(true))
          })
        }}
      >
        {isLoaded
          ? "The data's set!"
          : "Fetch the data and set it in the store!"}
      </button>
      <div>
        {!dummyData && <div>No data in the store yet!</div>}
        {dummyData &&
          dummyData.length > 0 &&
          dummyData.map(item => <div key={item.name}>{item.name}</div>)}
      </div>
    </>
  )
}

export default connect(state => {
  return {
    dummyData: state.dummyData?.data,
    isLoaded: state.dummyData?.isLoaded,
  }
})(ReduxButton)
