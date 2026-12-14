import {pipeline,env} from './transformers.min.js';
env.allowLocalModels=false;
env.backends.onnx.wasm.numThreads=1;
env.backends.onnx.wasm.wasmPaths=new URL('./',self.location.href).href;
let model;
self.onmessage=async({data:{samples,language}})=>{
 try{
 if(!model){
 let last=0;
 model=await pipeline('automatic-speech-recognition','Xenova/whisper-tiny',{quantized:true,progress_callback:e=>{
 if(e.status==='progress'&&Date.now()-last>350){last=Date.now();postMessage({progress:Math.round(e.progress)||0})}
 }})
 }
 postMessage({thinking:true});
 const opts={task:'transcribe',max_new_tokens:100};
 if(language&&language!=='or')opts.language=language;
 const result=await model(samples,opts);
 postMessage({text:result.text.trim()})
 }catch(e){postMessage({error:String(e.message).slice(0,160)})}
}