const MainContainer = (props) => {
  return (
    <div className="container main mt-4 p-4 rounded">
      {props.children}
    </div>
  )
}

export default MainContainer
