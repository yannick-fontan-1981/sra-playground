import type { NativeBox, NativeCommand } from '../logos-engine/v6-native-types.ts';
import { choiceRationale } from './choice-rationale.ts';
import { commandTerm } from './choice-input-rationale.ts';
import { action, check, compareTerms, count, noun, pair, relate, sentences, site, such, type Clause, type Term } from './reasoning-english.ts';

export type PanelChoicePhase = 'uncover_source' | 'reach_bridge_control' | 'reach_mechanism_control' | 'reach_matching_marker'
  | 'reach_floor_edge' | 'compare_marker' | 'reuse_terrain_change' | 'move_attached_support' | 'align_support'
  | 'test_new_control' | 'retest_transient_control' | 'prepare_selector' | 'test_new_terrain_context' | 'measure_direction'
  | 'test_landing_outline' | 'select_matching_peer' | 'recheck_direction_after_click' | 'recheck_prior_level_direction'
  | 'test_panel_control' | 'compare_non_point_control';
export type PanelChoiceFacts = {
  phase: PanelChoicePhase; command: NativeCommand; target?: NativeBox; actor?: NativeBox; peer?: NativeBox;
  routeLength?: number; changedPixels?: number; linked?: boolean; predicted?: boolean;
  beforeDistance?: number; afterDistance?: number; selectorDepth?: number;
  comparison?: { distance: number; depth: number }[];
  bridge?: { gain: number; cost: number; marker: NativeBox; support: NativeBox; compared: { gain: number; cost: number }[] };
  previousCommand?: string; source: Readonly<Record<string, unknown>>;
};
const where = (box?: NativeBox): Term | undefined => box && site(box[0]+1,box[1]+1,'pixel');
const requires = (subject:Term,object:Term,purpose?:Clause)=>action('require',{subject,object,...(purpose?{purpose}:{})});

/** Called at the public-input branch, with the actual selected panel context.
 * No legacy explanation and no return of the proposed command is consumed. */
export function panelChoice(facts:PanelChoiceFacts,evidence:readonly string[]) {
  const {phase,target,peer,linked,command}=facts, control=commandTerm(command.action_ref==='ACTION6'
    ?`${command.action_ref}:${command.data.x},${command.data.y}`:command.action_ref)??noun('control');
  const destination=noun('position',{location:where(target)});
  let cause:Clause, expected:Clause | undefined;
  switch(phase) {
    case 'uncover_source': cause=relate('so',action('cover',{subject:noun('actor'),object:noun('pattern',{of:noun('source')})}),
      requires(noun('selection',{of:noun('destination')}),noun('pattern',{modifier:'visible'})));break;
    case 'reach_bridge_control': cause=sentences(
      action('open',{subject:noun('placement',{modifier:'projected',of:noun('support'),location:where(facts.bridge?.support)}),
        object:noun('access',{of:count('footing',facts.bridge?.gain??NaN,undefined,'additional')}),tense:'can',
        origin:noun('mark',{location:where(facts.bridge?.marker)})}),
        action('have',{subject:noun('route',{modifier:'selected'}),object:count('command',facts.bridge?.cost??NaN)}),
        ...((facts.bridge?.compared.length??0)>1?[action('rank',{subject:noun('route',{modifier:'selected'}),state:'first',
          instrument:noun('cost',{modifier:'lowest'}),destination:{preposition:'among',term:count('route',facts.bridge!.compared.length,undefined,'compared')}})]:[]),
      requires(noun('control',{of:noun('support')}),noun('actor',{location:where(target)})));break;
    case 'reach_mechanism_control': cause=sentences(action('change',{subject:noun('control'),object:noun('tool'),tense:'past',
      destination:{preposition:'with',term:noun('actor',{location:where(target)})}}),
      requires(noun('test',{modifier:'next'}),noun('footing',{modifier:'same'})));break;
    case 'reach_matching_marker': cause=sentences(action('match',{subject:noun('pattern',{of:noun('mark',{location:where(target)})}),
      object:linked?noun('pattern',{of:noun('landing',{modifier:'earlier',location:where(peer)})}):noun('color',{of:noun('control')})}),
      requires(noun('test',{of:noun('connection')}),noun('actor',{location:where(target)})));break;
    case 'reach_floor_edge': cause=relate('so',action('border',{subject:noun('object',{location:where(target)}),object:noun('floor',{modifier:'measured'})}),
      action('change',{subject:noun('contact'),object:noun('access'),tense:'may'}));break;
    case 'compare_marker': cause=sentences(action('match',{subject:noun('pattern',{of:noun('mark',{location:where(target)})}),object:peer
      ?noun('pattern',{of:noun('mark',{location:where(peer)})}):noun('color',{of:control})}),
      action('depend',{subject:noun('landing',{of:control}),object:noun('mark',{modifier:'occupied'}),tense:'may'}));break;
    case 'reuse_terrain_change': cause=relate('so',action('change',{subject:control,object:noun('terrain',{location:where(target)}),tense:'past'}),
      requires(noun('route',{modifier:'projected'}),noun('terrain',{modifier:'same'})));break;
    case 'move_attached_support': cause=sentences(action('move',{subject:pair(noun('tool'),noun('support')),state:'together',tense:'past',instrument:control}),
      facts.predicted?requires(noun('crossing',{modifier:'projected'}),noun('placement',{of:noun('support'),location:where(target)}))
        :requires(noun('attachment',{modifier:'current'}),noun('confirmation',{})));break;
    case 'align_support': cause=sentences(action('move',{subject:control,object:noun('tool'),tense:'past'}),
      compareTerms(count('pixel',facts.afterDistance!), 'is less than', count('pixel',facts.beforeDistance!)),
      action('have',{subject:noun('movement',{modifier:'projected'}),object:noun('distance',{modifier:'lower'}),destination:{preposition:'to',term:noun('support',{location:where(target)})}}));break;
    case 'test_new_control': cause=sentences(action('reveal',{subject:noun('contact',{modifier:'earlier'}),object:control,tense:'past'}),
      requires(noun('effect',{of:control}),noun('measurement')));break;
    case 'retest_transient_control': cause=sentences(action('change',{subject:control,object:noun('region',{location:where(target)}),tense:'past',destination:{preposition:'within',term:noun('return')}}),
      facts.changedPixels? action('differ',{subject:count('pixel',facts.changedPixels),destination:{preposition:'from',term:noun('test',{modifier:'earlier'})}})
        :action('have',{subject:noun('effect'),object:noun('confirmation',{modifier:'remaining'})}),
      action('stay',{subject:noun('change'),state:'visible',tense:'may',destination:{preposition:'after',term:noun('return')}}));break;
    case 'prepare_selector': cause=sentences(action('connect',{subject:noun('change',{modifier:'recorded',plural:true}),object:noun('pattern',{of:noun('source',{location:where(target)})}),
      destination:{preposition:'to',term:noun('pattern',{of:noun('destination',{location:where(peer)})})}}),
      action('have',{subject:noun('destination',{modifier:'nearest'}),object:noun('test',{modifier:'pending'})}));
      if(facts.comparison?.length&&facts.comparison.length>1){const [a,b]=facts.comparison;
        cause=sentences(cause,a!.distance<b!.distance?compareTerms(count('pixel',a!.distance),'is less than',count('pixel',b!.distance))
          :a!.depth<b!.depth?compareTerms(count('click',a!.depth),'is less than',count('click',b!.depth))
          :action('rank',{subject:noun('candidate'),state:'first',instrument:noun('order',{of:noun('observation')})}));}
      break;
    case 'test_new_terrain_context': cause=sentences(action('change',{subject:control,object:noun('surface',{location:where(target)}),tense:'past'}),
      action('have',{subject:noun('arrangement',{modifier:'current'}),object:noun('test',{of:control}),negative:true}));break;
    case 'measure_direction': cause=sentences(requires(noun('direction',{of:control}),noun('measurement',{})),
      action('preserve',{subject:noun('test'),object:noun('surface',{modifier:'current'}),purpose:action('compare',{object:noun('movement',{plural:true})})}));break;
    case 'test_landing_outline': cause=sentences(action('appear',{subject:noun('outline',{location:where(target)}),tense:'past',destination:{preposition:'after',term:noun('movement',{of:noun('piece')})}}),
      action('indicate',{subject:noun('shape',{of:noun('outline')}),object:noun('landing'),tense:'may'}));break;
    case 'select_matching_peer': cause=sentences(action('reach',{subject:noun('piece',{modifier:'first'}),object:noun('foothold'),tense:'past'}),
      action('have',{subject:noun('shape',{modifier:'matching',location:where(target)}),object:noun('distance',{modifier:'minimum'}),destination:{preposition:'to',term:noun('position',{modifier:'earlier',location:where(peer)})}}),
      requires(noun('transfer',{modifier:'longer'}),noun('test',{of:noun('control',{of:noun('piece',{modifier:'other'})})})));break;
    case 'recheck_direction_after_click': cause=relate('so',action('change',{subject:commandTerm(facts.previousCommand!)??noun('click'),object:noun('board'),tense:'past'}),
      requires(noun('direction',{of:control}),noun('test',{})));break;
    case 'recheck_prior_level_direction': {
      const previous = action('change',{subject:control,object:noun('board'),tense:'past',
        destination:{preposition:'at',term:noun('level',{modifier:'earlier'})}});
      const memory = facts.source.recalledDirection as { inputs?: string[]; refs?: string[] } | undefined;
      const prior = memory?.refs?.[memory.inputs?.indexOf(command.action_ref) ?? -1];
      const clicks = facts.source.stationaryClickRefs;
      if (prior && evidence.includes(prior) && /^ACTION[1-4]$/.test(command.action_ref)
        && !facts.previousCommand && Array.isArray(clicks) && clicks.length === 2 && new Set(clicks).size === clicks.length
        && clicks.every(ref => typeof ref === 'string' && ref !== prior && evidence.includes(ref))) {
        cause = sentences(previous, relate('so',
          action('leave',{subject:count('click',clicks.length),object:noun('board',{article:'this'}),state:'unchanged',tense:'past'}),
          action('test',{subject:such('SIC'),object:control,purpose:action('find',{object:noun('movement',{modifier:'visible'})})}), 'comma'));
        const shape = noun('shape',{article:'a'});
        expected = sentences(action('compare',{object:noun('shape',{modifier:'visible',plural:true}),
          destination:{preposition:'after',term:control}}),
          check(relate('or',relate('or',action('move',{subject:shape}),action('change',{subject:noun('appearance',{of:noun('control',{article:'a'})})})),
            action('stay',{subject:noun('board'),state:'unchanged'}))));
      } else cause = sentences(previous, requires(noun('effect',{of:control}),noun('confirmation'),
        action('use',{object:noun('arrangement',{modifier:'current'})})));
      break;
    }
    case 'test_panel_control': cause=sentences(action('have',{subject:noun('control',{modifier:'visible',location:where(target)}),object:noun('effect',{modifier:'unmeasured'})}),
      action('rank',{subject:control,state:'first',instrument:noun('order',{of:noun('control',{modifier:'untested',plural:true})})}));break;
    case 'compare_non_point_control': cause=sentences(action('have',{subject:noun('panel'),object:noun('click',{modifier:'tested'})}),
      requires(noun('effect',{of:control}),noun('measurement'),action('compare',{object:pair(noun('click'),noun('movement'))})));break;
  }
  return choiceRationale('panel.'+phase,cause,facts,evidence,
    {...(expected ? { expected } : {}),goal:action(phase.startsWith('reach_')?'reach':phase==='uncover_source'?'reveal':'test',{object:phase.startsWith('reach_')?destination:phase==='uncover_source'?noun('pattern'):noun('effect',{of:control})})});
}
