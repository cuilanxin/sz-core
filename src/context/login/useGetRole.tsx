import { useEffect, useState } from "react";
import { ApartmentOutlined, CrownOutlined, TeamOutlined, UserOutlined } from "@ant-design/icons"
import type { ReactNode } from "react"

export type UserRole = 'staff' | 'leader' | 'manager' | 'admin'

export interface RoleOption {
  value: UserRole
  label: string
  description: string
  icon: ReactNode
}

export const ROLE_OPTIONS: RoleOption[] = [
  {
    value: 'staff',
    label: '员工',
    description: '查看个人信息，处理日常工作任务',
    icon: <UserOutlined />,
  },
  {
    value: 'leader',
    label: '组长',
    description: '管理小组成员，跟进任务协作进度',
    icon: <TeamOutlined />,
  },
  {
    value: 'manager',
    label: '部门主管',
    description: '查看部门数据，审批业务流程',
    icon: <ApartmentOutlined />,
  },
  {
    value: 'admin',
    label: '管理员',
    description: '配置系统权限，管理全局设置',
    icon: <CrownOutlined />,
  },
]



export function useGetRole() {
  const [roleList, setRoleList] = useState<RoleOption[]>();
  const [roleListLodaing, setRoleListLodaing] = useState(false);

  useEffect(() => {
    setRoleListLodaing(true)
  
    setTimeout(() => {
      setRoleList(ROLE_OPTIONS)
      setRoleListLodaing(false)
    }, 300);
  }, [])
  
  return {
    roleList,
    roleListLodaing,
  }
}