import { useEffect, useState } from "react";
import { Appbar } from "../components/Appbar";
import { Balance } from "../components/Balance";
import { Users } from "../components/Users";
import axios from "axios";

export function Dashboard() {
    const [balance, setBalance] = useState("")
    const [currentuser, setCurrentuser] = useState("")


    useEffect(() => {
        const token = localStorage.getItem("token")

        // fetch Current User by /me end point

        axios.get('http://localhost:3000/api/v1/user/me', {
            headers: {
                Authorization: "Bearer " + token
            }
        })
            .then(res => {
                setCurrentuser(res.data.user)
            })
            .catch(err => {
                console.log(err)
            })

        // fetch balanece
        axios.get("http://localhost:3000/api/v1/account/balance", {
            headers: {
                Authorization: "Bearer " + token
            }
        })
            .then(res => {
                setBalance(res.data.balance)
            })
            .catch(err => {
                console.log(err)
            })

    }, [])


    if (!currentuser) {
        return <div>Loading...</div>;
    }

    return (
        <div>
            <Appbar user={currentuser} />
            <div className="m-8">
                <Balance value={balance} />
                <Users currentUserId = {currentuser._id}/>
            </div>
        </div>
    )
}