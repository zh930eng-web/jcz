import { request } from "../request";

export const updatePasswordReqPath = "/user/update_password";

export function updatePasswordReq(data) {
    return request({
        url: updatePasswordReqPath,
        method: "post",
        data: data,
    });
}
