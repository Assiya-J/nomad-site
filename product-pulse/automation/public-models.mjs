import vm from 'node:vm';
import {CloudError} from './cloud-http.mjs';
export function validatePublicModels(homeSource,activitySource,summary,activity){
 for(const [source,input,call]of [[homeSource,summary,'homeModel(input)'],[activitySource,activity,'dayActivityModel(input)']]){
  const context=vm.createContext({input});vm.runInContext(source,context,{timeout:1000});
  if(!vm.runInContext(call,context,{timeout:1000}))throw new CloudError('PUBLIC_UI_MODEL_REJECTED');
 }
 return true;
}
