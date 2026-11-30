import React, { Children } from 'react';
export const AuthContext = React.createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = React.useState(null);
    const [loading, setLoading] = React.useState(true);

    React.useEffect(() =>{
        const storeUser = localStorage.getItem("user");
        if(storeUser) {
            setUser(JSON.parse(storeUser));
        }
        setLoading(false);
    }, []);

    const login = async (email, password) => {
      try{
        const {data} = await api.post('/auth/login', {email, password});
        setUser(data);
        localStorage.setItem("user", JSON.stringify(data));
        localStorage.setItem("token", data.token);
        return data;
      }
      catch(error){
        console.error("Login failed: ", error);
        throw error
      }
    };

    const register = async (name, email, password) =>{
      try{
        const{data} = await api.post('/auth/register', {name, email, password});
        setUser(data);
        return data;
      }
      catch(error){
        console.error("Registration failed", error);
        throw error;
      }
    }

    const verifyOTP = async () => {
      try{
        const {data} = await api.post('/auth/verify-otp');
        setUser(data);
        localStorage.setItem("user", JSON.stringify(data));
        localStorage.setItem("token", data.token);
        return data;
      }
      catch(error){
        console.error("OTP verification failed", error);
        throw error;
      }
    }

    const logOut = () =>{
      setUser(null);
      localStorage.removeItem("user");
      localStorage.removeItem("token")
    }

    return(
      <AuthContext.Provider value={{user, loading, login, logOut, verifyOTP, register }}>
        {children}
      </AuthContext.Provider>
    )

}