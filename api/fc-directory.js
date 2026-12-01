import {db} from 'hatchable';
import {getFxUser} from 'lib/fx-auth.js';
export const access='public';
export const methods=['GET'];
export default async function(req,res){
 if(!await getFxUser(req)) return res.status(401).json({error:'Sign in to continue.'});
 const [orgs,places]=await Promise.all([
 db.query("SELECT o.*,ARRAY(SELECT c.village FROM fc_coverage c WHERE c.org_id=o.id AND c.village=ANY(o.villages)) active_villages FROM fc_org o WHERE verified_on IS NOT NULL ORDER BY name"),
 db.query("SELECT village,lat,lng FROM fc_place ORDER BY village")]);
 return res.json({orgs:orgs.rows,places:places.rows});
}