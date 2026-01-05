import request from '@/utils/request'

// Get operation logs
export function getLogs(params) {
  return request({
    url: '/admin/logs',
    method: 'get',
    params
  })
}

// Get club logs for leaders
export function getClubLogs(clubId, params) {
  return request({
    url: `/leader/clubs/${clubId}/logs`,
    method: 'get',
    params
  })
}