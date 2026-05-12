
export const Appbar = ({user}) => {
    return <div className="shadow h-14 flex justify-between">
        <div className="flex flex-col justify-center h-full ml-4">
            Paytm App
        </div>
        <div className="flex ">
            <div className="flex items-center h-full mr-4 space-x-1">
                Hello <span className="text-green-600 font-semibold ml-2">
                    {user.firstName}
                </span>
            </div>
            {/* className="rounded-full h-12 w-12 bg-slate-200 flex justify-center mt-1 mr-2" */}
            <div className="rounded-full  h-12 w-12 bg-slate-200 flex justify-center mt-1 mr-2">
                <div className="flex flex-col justify-center h-full text-xl">
                    {user.firstName[0]}
                </div>
            </div>
        </div>

    </div>
}