import { useState } from "react";
import { toast } from "@/components/liquid-glass/glass-toast";

const useFetch = (cb: (...args: any[]) => Promise<any>) => {
    const[data, setData] = useState<any>(undefined);
    const[loading, setLoading] = useState<boolean>(false);
    const[error, setError] = useState<any>(null);

    const fn = async(...args: any[])=> {
        setLoading(true);
        setError(null);
        try {
            const response = await cb(...args);
            setData(response);
            setError(null);
        } catch(error: any) {
            setError(error);
            toast.error(error.message);
        } finally {
            setLoading(false);
        }
    }
    return {data, loading, error, fn};
}
export default useFetch;