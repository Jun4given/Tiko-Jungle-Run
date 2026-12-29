# The spoken lines for the race, number and letter games, made with the Kokoro speech model (voice am_michael).
#   pip install kokoro-onnx soundfile, download kokoro-v1.0.onnx and voices-v1.0.bin from the kokoro-onnx releases, then
#   python voice.py <folder with the two model files> [only these names...]   (all names: also writes ../voice/race.json, math.json, abc.json)
import sys,subprocess,os,json,base64
N=['zero','one','two','three','four','five','six','seven','eight','nine','ten'];T={}
T.update(n_race='Race cars!',n_math='Number games!',n_abc='Letter games!',
 rc_pick='Pick your car!',rc_start='Drag your car around with your finger!',rc_go='Go!',rc_zoom='Zoom!',rc_mud='Splat! Mud makes you slow.',rc_hot='Ouch! The lava is hot!',rc_end='Here comes the finish line!',
 rc_p1='First place! You won the race!',rc_p2='Second place! Great driving!',rc_p3='Third place! Great driving!',rc_p4='You made it to the finish! Great driving!',
 m_few='He is still hungry. Give him more.',m_many="Oh, that's too many. Let's try again.",m_bell='Ring the bell when he has enough.',m_pull='Drag the food to his mouth.',
 m_hop='Hop on the numbers. Start with one!',m_hear='Hop to the number you hear!',m_win='You crossed the lava by counting!',m_count="Let's count them.",m_now='How many dinos now?',
 a_road='Drive the car along the letter. Follow the stars!',a_lift='Now drive the next part.',a_lava='Hop to the letter you hear!',a_win='You crossed the lava! You know your letters!')
for i in range(1,11):T.update({f'num{i}':N[i].capitalize()+'!',f'f_{i}':f'Find {N[i]}!',f'w_{i}':f"That's {N[i]}."})
FOOD={'apple':('apple','apples'),'fish':('fish','fish'),'pizza':('pizza','pizzas')}
for n,k in[(2,'apple'),(1,'fish'),(3,'pizza'),(3,'apple'),(5,'fish'),(4,'pizza'),(6,'apple'),(4,'fish'),(7,'pizza')]:
 w=f'{N[n]} {FOOD[k][n>1]}';T[f'm_{k}{n}']=f'The dino is hungry! Give him {w}.';T[f'y_{k}{n}']=f'Yum! {w.capitalize()}!'
for a,b in[(1,1),(2,1),(1,2),(3,1),(2,2),(4,1),(3,2),(2,3),(1,3),(1,4)]:
 T[f'd_{a}{b}']=f"{N[a].capitalize()} {'dino' if a<2 else 'dinos'}. Here {'comes' if b<2 else 'come'} {N[b]} more!";T[f'e_{a}{b}']=f'Yes! {N[a].capitalize()} and {N[b]} make {N[a+b]}!'
T['num6']='Six.';T['f_6']='Find six.'
SLOW={'num6':.8,'y_pizza7':.8}
W=dict(A='apple',B='ball',C='car',D='dinosaur',E='egg',F='fish',G='gear',H='heart',I='igloo',J='jet',K='kite',L='lava',M='mushroom',N='nest',O='octopus',P='pizza',Q='queen',R='robot',S='star',T='Tiko',U='umbrella',V='volcano',W='wheel',X='',Y='yo-yo',Z='zebra')
# letter names are given as sounds, because the model reads a lone "A" as "uh"
S=dict(A='ˈeɪ',B='bˈiː',C='sˈiː',D='dˈiː',E='ˈiː',F='ˈɛf',G='dʒˈiː',H='ˈeɪtʃ',I='ˈaɪ',J='dʒˈeɪ',K='kˈeɪ',L='ˈɛl',M='ˈɛm',N='ˈɛn',O='ˈoʊ',P='pˈiː',Q='kjˈuː',R='ˈɑːɹ',S='ˈɛs',T='tˈiː',U='jˈuː',V='vˈiː',W='dˈʌbəljˌuː',X='ˈɛks',Y='wˈaɪ',Z='zˈiː')
P={}
def lines(ph):
 for c,w in W.items():
  L='ðə lˈɛɾɚ '+S[c];P[f'a_{c}']=L+'!';P[f'af_{c}']='fˈaɪnd '+L+'!';P[f'aw_{c}']='ðˈæts '+L+'.'
  P[f'ap_{c}']=S[c]+' ɪz fɔːɹ '+ph(w).strip(' .!')+'!' if w else S[c]+' ɪz æt ðɪ ˈɛnd əv bˈɑːks!'
# one file per game, so the iPad has three downloads instead of two hundred. The three map lines (n_...) stay as mp3 files
def bundle(src,out):
 P or lines(lambda w:w);names={**T,**P}
 for game,own in(('race',lambda n:n[:3]=='rc_'),('abc',lambda n:n in P or n in('a_road','a_lift','a_lava','a_win')),('math',lambda n:n[:3]!='rc_' and n not in P and n[:2] not in('n_','a_'))):
  json.dump({n:base64.b64encode(open(f'{src}/{n}.mp3','rb').read()).decode() for n in names if own(n)},open(f'{out}/{game}.json','w'),separators=(',',':'))
if __name__=='__main__':
 import numpy as np,soundfile as sf
 from kokoro_onnx import Kokoro
 d=sys.argv[1];only=sys.argv[2:];k=Kokoro(d+'/kokoro-v1.0.onnx',d+'/voices-v1.0.bin');lines(lambda w:k.tokenizer.phonemize(w,'en-us'));out=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','voice');os.makedirs('/tmp/clips',exist_ok=True)
 part=[int(x) for x in os.environ.get('PART','0/1').split('/')]
 for i,(n,t) in enumerate(sorted({**T,**P}.items())):
  if only and n not in only or i%part[1]!=part[0]:continue
  a,sr=k.create(t,voice='am_michael',speed=SLOW.get(n,.94),lang='en-us',is_phonemes=n in P)
  j=np.where(abs(a)>.008)[0];a=a[max(0,j[0]-600):j[-1]+1800];a=a/max(abs(a).max(),1e-6)*.89
  sf.write(f'/tmp/v_{n}.wav',a,sr);subprocess.run(['ffmpeg','-v','error','-y','-i',f'/tmp/v_{n}.wav','-ac','1','-b:a','48k',f'/tmp/clips/{n}.mp3'],check=True);os.remove(f'/tmp/v_{n}.wav')
 if not only and part[1]==1:bundle('/tmp/clips',out)
