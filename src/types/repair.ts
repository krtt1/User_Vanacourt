export interface RepairlistItem {
  repairlist_id: number;                 
  repairlist_details: string;            
  repairlist_price: number;              
}

export interface RepairItem {
  repair_id: string;                     
  user_id: string;                       
  repair_date: string;                   
  repair_status: 'pending' | 'in_progress' | 'completed' | 'cancelled' | string;

  room_num: string | null;               
  admin_name: string | null;             

  completed_date?: string | null;        
  repairlist: RepairlistItem | null;     
}

export interface RepairFormData {
  stay_id: string;                         
  admin_id: string;                        
  repairlist_id: number;                   
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled' | string; 
  reported_date: string;                   
}
