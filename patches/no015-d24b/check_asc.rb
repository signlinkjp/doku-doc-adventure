#!/usr/bin/env ruby
require 'openssl'
require 'base64'
require 'json'
require 'net/http'
require 'uri'
def b64(s); Base64.urlsafe_encode64(s,padding:false); end
begin
 kid=ENV.fetch('ASC_ID'); issuer=ENV.fetch('ASC_ISSUER'); key=OpenSSL::PKey.read(ENV.fetch('ASC_KEY'))
 raise 'invalid key configuration' if kid.empty? || issuer.empty?
 now=Time.now.to_i
 data=[b64(JSON.generate(alg:'ES256',kid:kid,typ:'JWT')),b64(JSON.generate(iss:issuer,iat:now,exp:now+600,aud:'appstoreconnect-v1'))].join('.')
 ints=OpenSSL::ASN1.decode(key.sign(OpenSSL::Digest::SHA256.new,data)).value
 sig=ints.map{|i| h=i.value.to_i.to_s(16); raise 'signature size' if h.size>64; [h.rjust(64,'0')].pack('H*')}.join
 jwt=data+'.'+b64(sig)
 def get(path,jwt)
  u=URI(path)
  raise 'unexpected API endpoint' unless u.scheme=='https' && u.host=='api.appstoreconnect.apple.com' && u.port==443 && u.path.start_with?('/v1/') && !u.userinfo
  req=Net::HTTP::Get.new(u);req['Authorization']="Bearer #{jwt}"
  res=Net::HTTP.start(u.host,u.port,use_ssl:true,open_timeout:15,read_timeout:30){|h|h.request(req)}
  raise "Apple API HTTP #{res.code}" unless res.is_a?(Net::HTTPSuccess)
  JSON.parse(res.body)
 end
 base='https://api.appstoreconnect.apple.com/v1'
 app=get(base+'/apps/6844602332',jwt).fetch('data')
 raise 'wrong app' unless app.fetch('id')=='6844602332' && app.fetch('attributes').fetch('bundleId')=='jp.signlink.DokuDocAdventure'
 puts 'ASC app record and bundle identifier: PASS'
 q=URI.encode_www_form({'filter[app]'=>'6844602332','filter[version]'=>'3','limit'=>'200'})
 builds=get(base+'/builds?'+q,jwt)
 raise 'Build 3 already exists; stop for manual review' unless builds.fetch('data').empty? && !builds.fetch('links',{})['next']
 puts 'Build 3 absent from returned ASC build inventory: PASS'
 q2=URI.encode_www_form({'filter[app]'=>'6844602332','filter[version]'=>'2','limit'=>'200'})
 past=get(base+'/builds?'+q2,jwt).fetch('data')
 raise 'expected previous Build 2 not returned' unless past.any?{|b|b.fetch('attributes').fetch('version')=='2'}
 puts 'Prior Build 2 confirmed via ASC: PASS'
rescue StandardError => e
 warn "ASC gate blocked (#{e.class}); no signing or upload. Review credential/API/build inventory."
 exit 1
end
