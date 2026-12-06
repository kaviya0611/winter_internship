function Counter(){
    const [attendance,setAttendance]=useState(75);
    function increament(){
        setAttendance(attendance+5);
        console.log(attendance);
    }
    return (
        <>
        <h1>{attendance}</h1>
        <button onClick={increament}>
            Increment
        </button>
        </>
    )
}
export default Counter;