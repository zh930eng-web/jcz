import { request } from "../request";

export const verifyReqPath = "/user/verify";

export function verifyReq(data) {
    return request({
        url: verifyReqPath,
        method: "post",
        data: data,
    });
}
