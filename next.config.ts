import type { NextConfig } from "next";
const config:NextConfig={
  poweredByHeader:false,
  async headers(){
    return [
      {source:"/:path*",headers:[
        {key:"X-Content-Type-Options",value:"nosniff"},
        {key:"Referrer-Policy",value:"strict-origin-when-cross-origin"},
        {key:"X-Frame-Options",value:"DENY"},
        {key:"Permissions-Policy",value:"camera=(), microphone=(), geolocation=()"},
        {key:"X-Robots-Tag",value:"noindex, nofollow"}
      ]},
      ...["/access/:path*","/auth/:path*","/account/:path*","/dashboard/:path*"].map(source=>({source,headers:[
        {key:"Cache-Control",value:"private, no-store"},
        {key:"Referrer-Policy",value:"no-referrer"}
      ]}))
    ];
  }
};
export default config;
