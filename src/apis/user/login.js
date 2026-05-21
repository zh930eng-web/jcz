import { request } from "../request";

export const loginReqPath = "/user/login";

export function loginReq(data) {
    return request({
        url: loginReqPath,
        method: "post",
        data: data,
    });
}
